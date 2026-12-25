import type { ActionRegistry } from '../core/action-registry';
import type { AppRuntime } from '../core/runtime-contract';
import type { CollectionController } from '../controllers/collection-controller';

export function registerCollectionActions(
  actions: ActionRegistry,
  runtime: AppRuntime,
  collections: CollectionController,
): void {
  actions.register('create-collection', () => collections.openEditor());
  actions.register('edit-collection', (element) => {
    const collection = runtime.state.collections.find((item) => item.id === element.dataset.id);
    if (collection) collections.openEditor(collection);
  });
  actions.register('edit-collection-display', (element) => {
    const collection = runtime.state.collections.find((item) => item.id === element.dataset.id);
    if (collection) collections.openEditor(collection, true);
  });
  actions.register('collection-next-page', () => collections.goToPage(1));
  actions.register('collection-previous-page', () => collections.goToPage(0));
  actions.register('open-collection', (element) => {
    const id = element.dataset.id;
    if (!id || !runtime.state.collections.some((item) => item.id === id)) return;
    runtime.state.selectedCollectionId = id;
    runtime.state.selectedId = undefined;
    runtime.render();
  });
  actions.register('delete-collection', (element) => {
    const id = element.dataset.id;
    if (!id) return;
    const collection = runtime.state.collections.find((item) => item.id === id);
    if (!collection) return;
    runtime.state.modal = { type: 'delete-collection', collectionId: id };
    runtime.render();
  });
  actions.register('confirm-delete-collection', (element) => {
    const id = element.dataset.id;
    if (id) return collections.deleteCollection(id);
  });
  actions.register('back-to-collections', () => {
    runtime.state.selectedCollectionId = undefined;
    runtime.state.selectedId = undefined;
    runtime.render();
  });
  actions.register('library-entry-back', () => {
    runtime.state.selectedId = undefined;
    runtime.render();
  });
}
