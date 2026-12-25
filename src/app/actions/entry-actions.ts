import type { ActionRegistry } from '../core/action-registry';
import type { AppRuntime, EntryMutationPort } from '../core/runtime-contract';
import type { LexicalRelation, RelationGroupKey } from '../../domain/types';
import { paginateRelations, RELATION_PAGE_SIZE, sortRelations } from '../../domain/relation-pages';

const relationGroups: RelationGroupKey[] = ['synonyms', 'antonyms', 'phrasalVerbs', 'expressions', 'collocations', 'wordFamily'];

function relationFromState(runtime: AppRuntime, element: HTMLElement): { relation: LexicalRelation; sourceLanguage: string } | undefined {
  const entry = runtime.state.entries.find((item) => item.id === element.dataset.entryId);
  const meaningIndex = Number(element.dataset.meaningIndex);
  const relationIndex = Number(element.dataset.relationIndex);
  const kind = element.dataset.kind as RelationGroupKey;
  if (!entry || !relationGroups.includes(kind) || !Number.isInteger(meaningIndex) || !Number.isInteger(relationIndex)) return undefined;
  const meaning = entry.definitions[meaningIndex];
  const relation = meaning?.[kind]?.[relationIndex];
  return relation ? { relation, sourceLanguage: entry.language } : undefined;
}

export function registerEntryActions(actions: ActionRegistry, runtime: AppRuntime, entries: EntryMutationPort): void {
  actions.register('new-entry', () => entries.openEditor());
  actions.register('edit-entry', (element) => {
    const entry = runtime.state.entries.find((item) => item.id === element.dataset.id);
    if (entry) entries.openEditor(entry);
  });
  actions.register('close-modal', (element, event) => {
    if (element.classList.contains('modal-scrim') && (event.target as HTMLElement).closest('[data-stop-close]')) return;
    const current = runtime.state.modal;
    if (current?.type === 'relation' && current.browser) {
      runtime.state.modal = { type: 'relation-browser', ...current.browser };
    } else {
      runtime.state.modal = null;
    }
    runtime.render();
  });
  actions.register('add-meaning', () => entries.addMeaning());
  actions.register('editor-next-page', () => entries.nextEditorPage());
  actions.register('editor-previous-page', () => entries.previousEditorPage());
  actions.register('editor-go-page', (element) => entries.goToEditorPage(Number(element.dataset.page)));
  actions.register('open-editor-organization', () => {
    const menu = runtime.root.querySelector<HTMLDetailsElement>('.editor-overflow-menu');
    if (menu) menu.open = false;
    const panel = runtime.root.querySelector<HTMLDetailsElement>('#editor-organization');
    if (!panel) return;
    panel.open = true;
    panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  actions.register('remove-meaning', (element) => entries.removeMeaning(Number(element.dataset.index)));
  actions.register('add-relation', (element) => {
    const kind = element.dataset.kind as RelationGroupKey;
    if (relationGroups.includes(kind)) entries.addRelation(kind, Number(element.dataset.meaningIndex));
  });
  actions.register('remove-relation', (element) => {
    const kind = element.dataset.kind as RelationGroupKey;
    if (relationGroups.includes(kind)) entries.removeRelation(kind, Number(element.dataset.meaningIndex), Number(element.dataset.relationIndex));
  });
  actions.register('add-relation-sense', (element) => {
    const kind = element.dataset.kind as RelationGroupKey;
    if (relationGroups.includes(kind)) {
      entries.addRelationSense(kind, Number(element.dataset.meaningIndex), Number(element.dataset.relationIndex));
    }
  });
  actions.register('remove-relation-sense', (element) => {
    const kind = element.dataset.kind as RelationGroupKey;
    if (relationGroups.includes(kind)) {
      entries.removeRelationSense(kind, Number(element.dataset.meaningIndex), Number(element.dataset.relationIndex), Number(element.dataset.senseIndex));
    }
  });
  actions.register('open-relation-browser', (element) => {
    const entryId = element.dataset.entryId;
    const meaningIndex = Number(element.dataset.meaningIndex);
    const kind = element.dataset.kind as RelationGroupKey;
    const entry = runtime.state.entries.find((item) => item.id === entryId);
    if (!entry || !relationGroups.includes(kind) || !entry.definitions[meaningIndex]) return;
    runtime.state.modal = { type: 'relation-browser', entryId: entry.id, meaningIndex, kind, page: 0 };
    runtime.render();
  });
  actions.register('relation-browser-page', (element) => {
    const modal = runtime.state.modal;
    if (modal?.type !== 'relation-browser') return;
    const entry = runtime.state.entries.find((item) => item.id === modal.entryId);
    const meaning = entry?.definitions[modal.meaningIndex];
    if (!meaning) return;
    const sorted = sortRelations(meaning[modal.kind] ?? [], entry.language);
    const current = paginateRelations(sorted, modal.page, RELATION_PAGE_SIZE);
    const direction = Number(element.dataset.direction);
    if (!Number.isFinite(direction) || direction === 0) return;
    modal.page = Math.min(current.pageCount - 1, Math.max(0, current.page + Math.sign(direction)));
    runtime.render();
  });
  actions.register('open-relation', (element) => {
    const result = relationFromState(runtime, element);
    if (!result) return;
    const browser = runtime.state.modal?.type === 'relation-browser'
      ? { ...runtime.state.modal }
      : undefined;
    runtime.state.modal = { type: 'relation', ...result, browser };
    runtime.render();
  });
  actions.register('toggle-favourite', (element) => {
    const id = element.dataset.id;
    if (id) return entries.toggleFavourite(id);
  });
  actions.register('delete-entry', (element) => {
    const id = element.dataset.id;
    if (!id || !runtime.state.entries.some((entry) => entry.id === id)) return;
    runtime.state.modal = { type: 'delete', entryId: id };
    runtime.render();
  });
  actions.register('confirm-delete', (element) => {
    const id = element.dataset.id;
    if (id) return entries.deleteEntry(id);
  });
}
