import { describe, expect, it, vi } from 'vitest';
import { EntryController } from './entry-controller';
import { createBlankDraft } from '../core/app-state';
import type { AppRuntime } from '../core/runtime-contract';

function createRuntime(): AppRuntime {
  return {
    root: { querySelector: () => null } as unknown as HTMLElement,
    state: {
      view: 'library',
      entries: [],
      collections: [],
      settings: { key: 'app', interfaceLanguage: 'en-CA', defaultLanguage: 'en-CA', fontScale: 1, seeded: true },
      settingsSection: 'home',
      search: '',
      partOfSpeech: 'all',
      favouritesOnly: false,
      modal: null,
      exerciseRevealed: false,
    },
    store: {
      init: async () => undefined,
      listEntries: async () => [],
      getEntry: async () => undefined,
      saveEntry: async () => undefined,
      deleteEntry: async () => undefined,
      listCollections: async () => [],
      saveCollection: async () => undefined,
      getSettings: async () => ({ key: 'app', interfaceLanguage: 'en-CA', defaultLanguage: 'en-CA', fontScale: 1, seeded: true }),
      saveSettings: async () => undefined,
      replaceAll: async () => undefined,
      getStorageMode: () => 'localstorage',
    },
    features: { has: () => true } as unknown as AppRuntime['features'],
    render: () => undefined,
    refresh: async () => undefined,
    notify: () => undefined,
    navigate: () => undefined,
  };
}

describe('EntryController', () => {
  it('does nothing when meaning controls are invoked outside an open editor', () => {
    const controller = new EntryController(createRuntime());
    expect(() => controller.addMeaning()).not.toThrow();
    expect(() => controller.removeMeaning(0)).not.toThrow();
    expect(() => controller.syncDraftFromForm()).not.toThrow();
  });

  it('adds detailed relationship items to the selected meaning', () => {
    const runtime = createRuntime();
    runtime.state.modal = {
      type: 'editor',
      draft: createBlankDraft(runtime.state.settings),
      collectionIds: [],
      format: 'monograph',
      returnToLibrary: true,
    };
    const controller = new EntryController(runtime);

    controller.addRelation('phrasalVerbs', 0);

    expect(runtime.state.modal?.type).toBe('editor');
    if (runtime.state.modal?.type === 'editor') {
      expect(runtime.state.modal.draft.definitions[0].phrasalVerbs).toEqual([{ term: '', examples: [], senses: [] }]);
      expect(runtime.state.modal.expandedRelationGroup).toBe('phrasalVerbs');
      controller.addRelationSense('phrasalVerbs', 0, 0);
      expect(runtime.state.modal.draft.definitions[0].phrasalVerbs?.[0].senses).toHaveLength(1);
      expect(runtime.state.modal.draft.definitions[0].phrasalVerbs?.[0].senses?.[0].text).toBe('');
    }
  });
  it('refuses to open a new word editor outside a selected dictionary', () => {
    const runtime = createRuntime();
    const notify = vi.fn();
    runtime.notify = notify;
    runtime.state.view = 'dictionary';

    new EntryController(runtime).openEditor();

    expect(runtime.state.modal).toBeNull();
    expect(notify).toHaveBeenCalledWith(
      'Create or open a dictionary before adding a word. Words must belong to a dictionary.',
      'error',
    );
  });

});
