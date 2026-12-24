import type { ActionRegistry } from '../core/action-registry';
import type { AppRuntime, EntryMutationPort } from '../core/runtime-contract';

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
