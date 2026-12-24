import type { ActionRegistry } from '../core/action-registry';
import type { AppRuntime, EntryMutationPort } from '../core/runtime-contract';
import type { LexicalRelation, RelationGroupKey } from '../../domain/types';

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
    runtime.state.modal = null;
    runtime.render();
  });
  actions.register('add-meaning', () => entries.addMeaning());
  actions.register('remove-meaning', (element) => entries.removeMeaning(Number(element.dataset.index)));
  actions.register('add-relation', (element) => {
    const kind = element.dataset.kind as RelationGroupKey;
    if (relationGroups.includes(kind)) entries.addRelation(kind, Number(element.dataset.meaningIndex));
  });
  actions.register('remove-relation', (element) => {
    const kind = element.dataset.kind as RelationGroupKey;
    if (relationGroups.includes(kind)) entries.removeRelation(kind, Number(element.dataset.meaningIndex), Number(element.dataset.relationIndex));
  });
  actions.register('open-relation', (element) => {
    const result = relationFromState(runtime, element);
    if (!result) return;
    runtime.state.modal = { type: 'relation', ...result };
    runtime.render();
  });
  actions.register('toggle-favourite', (element) => {
    const id = element.dataset.id;
    if (id) return entries.toggleFavourite(id);
  });
  actions.register('delete-entry', (element) => {
    const id = element.dataset.id;
    if (!id) return;
    runtime.state.modal = { type: 'delete', entryId: id };
    runtime.render();
  });
  actions.register('confirm-delete', (element) => {
    const id = element.dataset.id;
    if (id) return entries.deleteEntry(id);
  });
}
