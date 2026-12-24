import { describe, expect, it, vi } from 'vitest';
import { ActionRegistry } from '../core/action-registry';
import type { AppRuntime, EntryMutationPort } from '../core/runtime-contract';
import { registerEntryActions } from './entry-actions';
import type { Entry } from '../../domain/types';

function createRuntime(): { runtime: AppRuntime; actions: ActionRegistry } {
  const entry: Entry = {
    id: 'entry-to-die',
    term: 'to die',
    pronunciation: '',
    language: 'en-CA',
    partOfSpeech: 'verb',
    level: '',
    definitions: [{
      id: 'meaning-1', text: 'To stop living.', examples: [], synonyms: [], antonyms: [],
      phrasalVerbs: Array.from({ length: 10 }, (_, index) => ({ term: 'expression ' + String(index + 1).padStart(2, '0') })),
    }],
    inflections: [], collocations: [], phrases: [], wordFamily: [], register: '', notes: '', tags: [],
    favourite: false, createdAt: '2026-01-01', updatedAt: '2026-01-01',
  };
  const state = {
    view: 'library', entries: [entry], collections: [],
    settings: { key: 'app', interfaceLanguage: 'en-CA', defaultLanguage: 'en-CA', fontScale: 1, seeded: true },
    settingsSection: 'home', selectedId: undefined, selectedCollectionId: undefined,
    search: '', partOfSpeech: 'all', favouritesOnly: false, modal: null, exerciseRevealed: false,
  };
  const runtime = { state, render: vi.fn(), notify: vi.fn() } as unknown as AppRuntime;
  const port = {
    openEditor: vi.fn(), syncDraftFromForm: vi.fn(), addMeaning: vi.fn(), removeMeaning: vi.fn(),
    addRelation: vi.fn(), removeRelation: vi.fn(), addRelationSense: vi.fn(), removeRelationSense: vi.fn(),
    toggleFavourite: vi.fn(), deleteEntry: vi.fn(),
  } as unknown as EntryMutationPort;
  const actions = new ActionRegistry();
  registerEntryActions(actions, runtime, port);
  return { runtime, actions };
}

describe('relationship browser actions', () => {
  it('opens a relationship group without navigating away from the dictionary entry', async () => {
    const { runtime, actions } = createRuntime();
    await actions.dispatch('open-relation-browser', {
      dataset: { entryId: 'entry-to-die', meaningIndex: '0', kind: 'phrasalVerbs' },
    } as unknown as HTMLElement, new Event('click'));
    expect(runtime.state.modal).toEqual({
      type: 'relation-browser', entryId: 'entry-to-die', meaningIndex: 0, kind: 'phrasalVerbs', page: 0,
    });
    expect(runtime.render).toHaveBeenCalledOnce();
  });

  it('opens a detailed record and returns to the same browser page when closed', async () => {
    const { runtime, actions } = createRuntime();
    runtime.state.modal = {
      type: 'relation-browser', entryId: 'entry-to-die', meaningIndex: 0, kind: 'phrasalVerbs', page: 1,
    };
    await actions.dispatch('open-relation', {
      dataset: { entryId: 'entry-to-die', meaningIndex: '0', kind: 'phrasalVerbs', relationIndex: '0' },
    } as unknown as HTMLElement, new Event('click'));
    expect(runtime.state.modal?.type).toBe('relation');
    const closeElement = {
      classList: { contains: () => false },
    } as unknown as HTMLElement;
    await actions.dispatch('close-modal', closeElement, { target: { closest: () => null } } as unknown as Event);
    expect(runtime.state.modal).toEqual({
      type: 'relation-browser', entryId: 'entry-to-die', meaningIndex: 0, kind: 'phrasalVerbs', page: 1,
    });
  });

  it('moves between pages without changing the selected entry or category', async () => {
    const { runtime, actions } = createRuntime();
    runtime.state.modal = {
      type: 'relation-browser', entryId: 'entry-to-die', meaningIndex: 0, kind: 'phrasalVerbs', page: 0,
    };
    await actions.dispatch('relation-browser-page', {
      dataset: { direction: '1' },
    } as unknown as HTMLElement, new Event('click'));
    expect(runtime.state.modal?.type).toBe('relation-browser');
    if (runtime.state.modal?.type === 'relation-browser') {
      expect(runtime.state.modal.page).toBe(1);
      expect(runtime.state.modal.entryId).toBe('entry-to-die');
      expect(runtime.state.modal.kind).toBe('phrasalVerbs');
    }
  });
});
