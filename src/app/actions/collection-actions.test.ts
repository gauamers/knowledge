import { describe, expect, it, vi } from 'vitest';
import { ActionRegistry } from '../core/action-registry';
import { registerCollectionActions } from './collection-actions';
import type { AppRuntime } from '../core/runtime-contract';
import type { CollectionController } from '../controllers/collection-controller';

describe('collection navigation', () => {
  it('opens a dictionary without navigating to the Words search feature', async () => {
    const collection = {
      id: 'collection-1', name: 'Vocabulary', description: '', colour: 'blue',
      format: 'compendium', entryIds: [], createdAt: '2026-01-01', updatedAt: '2026-01-01',
    };
    const state = { collections: [collection], selectedCollectionId: undefined, selectedId: undefined };
    const render = vi.fn();
    const navigate = vi.fn();
    const runtime = { state, render, navigate } as unknown as AppRuntime;
    const controller = { openEditor: vi.fn() } as unknown as CollectionController;
    const actions = new ActionRegistry();
    registerCollectionActions(actions, runtime, controller);
    const element = { dataset: { id: collection.id } } as unknown as HTMLElement;

    await actions.dispatch('open-collection', element, new Event('click'));

    expect(state.selectedCollectionId).toBe(collection.id);
    expect(state.selectedId).toBeUndefined();
    expect(render).toHaveBeenCalledOnce();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('routes the two wizard buttons to the correct setup page', async () => {
    const goToPage = vi.fn();
    const runtime = { state: { collections: [] }, render: vi.fn() } as unknown as AppRuntime;
    const controller = { openEditor: vi.fn(), deleteCollection: vi.fn(), goToPage } as unknown as CollectionController;
    const actions = new ActionRegistry();
    registerCollectionActions(actions, runtime, controller);

    await actions.dispatch('collection-next-page', {} as HTMLElement, new Event('click'));
    await actions.dispatch('collection-previous-page', {} as HTMLElement, new Event('click'));

    expect(goToPage).toHaveBeenNthCalledWith(1, 1);
    expect(goToPage).toHaveBeenNthCalledWith(2, 0);
  });

  it('opens a deletion confirmation before removing a dictionary', async () => {
    const collection = {
      id: 'collection-delete', name: 'Archive', description: '', colour: 'blue',
      format: 'compendium', entryIds: [], createdAt: '2026-01-01', updatedAt: '2026-01-01',
    };
    const state = { collections: [collection], modal: null };
    const render = vi.fn();
    const deleteCollection = vi.fn();
    const runtime = { state, render } as unknown as AppRuntime;
    const controller = { openEditor: vi.fn(), deleteCollection } as unknown as CollectionController;
    const actions = new ActionRegistry();
    registerCollectionActions(actions, runtime, controller);

    await actions.dispatch('delete-collection', { dataset: { id: collection.id } } as unknown as HTMLElement, new Event('click'));
    expect(state.modal).toEqual({ type: 'delete-collection', collectionId: collection.id });
    expect(deleteCollection).not.toHaveBeenCalled();

    await actions.dispatch('confirm-delete-collection', { dataset: { id: collection.id } } as unknown as HTMLElement, new Event('click'));
    expect(deleteCollection).toHaveBeenCalledWith(collection.id);
    expect(render).toHaveBeenCalledOnce();
  });
});
