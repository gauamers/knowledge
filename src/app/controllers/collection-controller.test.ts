import { describe, expect, it, vi } from 'vitest';
import type { AppRuntime } from '../core/runtime-contract';
import type { AppSettings, Collection, Entry } from '../../domain/types';
import { CollectionController } from './collection-controller';

describe('CollectionController setup flow', () => {
  it('opens the presentation page directly when customising a dictionary from Settings', () => {
    const collection = {
      id: 'dictionary-edit', name: 'Reference', description: '', colour: 'blue',
      format: 'compendium' as const, entryIds: [], createdAt: '2026-01-01', updatedAt: '2026-01-01',
    };
    const runtime = {
      state: { collections: [collection], modal: null },
      render: vi.fn(),
      root: { querySelector: vi.fn() },
    } as unknown as AppRuntime;

    new CollectionController(runtime).openEditor(collection, true);

    expect(runtime.state.modal).toMatchObject({ type: 'collection', collectionId: collection.id, page: 1 });
    expect(runtime.render).toHaveBeenCalledOnce();
  });
});

describe('CollectionController.deleteCollection', () => {
  it('deletes words exclusive to the selected dictionary and retains shared words atomically', async () => {
    const first = {
      id: 'dictionary-one', name: 'First', description: '', colour: 'blue', format: 'monograph' as const,
      entryIds: ['exclusive-word', 'shared-word'], createdAt: '2026-01-01', updatedAt: '2026-01-01',
    };
    const second = {
      id: 'dictionary-two', name: 'Second', description: '', colour: 'sage', format: 'compendium' as const,
      entryIds: ['shared-word', 'other-word'], createdAt: '2026-01-01', updatedAt: '2026-01-01',
    };
    const entries = [
      { id: 'exclusive-word', term: 'exclusive' },
      { id: 'shared-word', term: 'shared' },
      { id: 'other-word', term: 'other' },
    ];
    const settings = { key: 'app', interfaceLanguage: 'en-CA', defaultLanguage: 'en-CA', fontScale: 1, seeded: true };
    const state = {
      view: 'library', entries, collections: [first, second], settings,
      selectedCollectionId: first.id, selectedId: undefined, modal: { type: 'delete-collection', collectionId: first.id },
    };
    const replaceAll = vi.fn(async (_entries: Entry[], _collections: Collection[], _settings: AppSettings) => undefined);
    const runtime = {
      state,
      store: { replaceAll },
      refresh: vi.fn(async () => undefined),
      navigate: vi.fn(),
      notify: vi.fn(),
    } as unknown as AppRuntime;
    const controller = new CollectionController(runtime);

    await controller.deleteCollection(first.id);

    expect(replaceAll).toHaveBeenCalledOnce();
    const [savedEntries, savedCollections, savedSettings] = replaceAll.mock.calls[0];
    expect(savedEntries.map((entry) => entry.id)).toEqual(['shared-word', 'other-word']);
    expect(savedCollections).toEqual([second]);
    expect(savedSettings).toBe(settings);
    expect(runtime.navigate).toHaveBeenCalledWith('library');
    expect(runtime.notify).toHaveBeenCalledWith(expect.stringContaining('1 exclusive entry was also removed; shared entries were kept.'));
  });

  it('keeps the user in Settings after deleting a dictionary from Dictionary presentation', async () => {
    const collection: Collection = {
      id: 'dictionary-settings', name: 'Archive', description: '', colour: 'blue', format: 'compendium',
      entryIds: [], createdAt: '2026-01-01', updatedAt: '2026-01-01',
    };
    const entries: Entry[] = [];
    const collections: Collection[] = [collection];
    const state = {
      view: 'settings',
      settingsSection: 'dictionary-reading',
      entries,
      collections,
      settings: { key: 'app', interfaceLanguage: 'en-CA', fontScale: 1, seeded: true },
      modal: { type: 'delete-collection', collectionId: collection.id },
      selectedCollectionId: undefined,
      selectedId: undefined,
    };
    const replaceAll = vi.fn(async (nextEntries: Entry[], nextCollections: Collection[]) => {
      state.entries = nextEntries;
      state.collections = nextCollections;
    });
    const render = vi.fn();
    const navigate = vi.fn();
    const runtime = {
      state, store: { replaceAll }, refresh: vi.fn(async () => undefined),
      render, navigate, notify: vi.fn(),
    } as unknown as AppRuntime;

    await new CollectionController(runtime).deleteCollection(collection.id);

    expect(state.collections).toEqual([]);
    expect(state.modal).toBeNull();
    expect(render).toHaveBeenCalledOnce();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does nothing when the dictionary no longer exists', async () => {
    const replaceAll = vi.fn();
    const runtime = {
      state: { collections: [], entries: [], settings: {} },
      store: { replaceAll },
      refresh: vi.fn(),
      navigate: vi.fn(),
      notify: vi.fn(),
    } as unknown as AppRuntime;
    await new CollectionController(runtime).deleteCollection('missing');
    expect(replaceAll).not.toHaveBeenCalled();
  });
});
