import { describe, expect, it, vi } from 'vitest';
import type { AppRuntime } from '../core/runtime-contract';
import type { AppSettings, Collection, Entry } from '../../domain/types';
import { CollectionController } from './collection-controller';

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
