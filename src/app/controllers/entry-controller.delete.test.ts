import { describe, expect, it, vi } from 'vitest';
import type { AppRuntime } from '../core/runtime-contract';
import type { AppSettings, Collection, Entry } from '../../domain/types';
import { EntryController } from './entry-controller';

describe('EntryController.deleteEntry', () => {
  it('removes the word from the library and cleans every dictionary membership in one write', async () => {
    const entry: Entry = {
      id: 'entry-delete', term: 'to die', pronunciation: '', language: 'en-CA', partOfSpeech: 'verb', level: '',
      definitions: [{ id: 'meaning-1', text: 'To stop living.', examples: [], synonyms: [], antonyms: [] }],
      inflections: [], collocations: [], phrases: [], wordFamily: [], register: '', notes: '', tags: [],
      favourite: false, createdAt: '2026-01-01', updatedAt: '2026-01-01',
    };
    const collections: Collection[] = [
      { id: 'one', name: 'One', description: '', colour: 'blue', format: 'compendium', entryIds: [entry.id], createdAt: '2026-01-01', updatedAt: '2026-01-01' },
      { id: 'two', name: 'Two', description: '', colour: 'sage', format: 'monograph', entryIds: [entry.id, 'another'], createdAt: '2026-01-01', updatedAt: '2026-01-01' },
    ];
    const settings: AppSettings = {
      key: 'app', interfaceLanguage: 'en-CA', defaultLanguage: 'en-CA', fontScale: 1, seeded: true,
    };
    const state = {
      view: 'library', entries: [entry], collections, settings, selectedCollectionId: 'one',
      selectedId: entry.id, search: '', partOfSpeech: 'all', favouritesOnly: false,
      modal: { type: 'delete', entryId: entry.id },
    };
    const replaceAll = vi.fn(async (_entries: Entry[], _collections: Collection[], _settings: AppSettings) => undefined);
    const runtime = {
      state,
      store: { replaceAll },
      refresh: vi.fn(async () => undefined),
      render: vi.fn(),
      navigate: vi.fn(),
      notify: vi.fn(),
    } as unknown as AppRuntime;

    await new EntryController(runtime).deleteEntry(entry.id);

    expect(replaceAll).toHaveBeenCalledOnce();
    const [savedEntries, savedCollections, savedSettings] = replaceAll.mock.calls[0];
    expect(savedEntries).toEqual([]);
    expect(savedCollections.map((collection) => collection.entryIds)).toEqual([[], ['another']]);
    expect(savedSettings).toBe(settings);
    expect(runtime.render).toHaveBeenCalledOnce();
  });
});
