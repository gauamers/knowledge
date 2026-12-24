import { describe, expect, it } from 'vitest';
import type { AppState } from '../core/app-state';
import type { Entry } from '../../domain/types';
import { renderModal } from './modal-renderer';

const entry = {
  id: 'word-1', term: 'to die', language: 'en-CA', partOfSpeech: 'verb',
} as Entry;
const dictionary = {
  id: 'dictionary-1', name: 'Death vocabulary', description: '', colour: 'blue', format: 'monograph',
  entryIds: ['word-1', 'shared-word'], createdAt: '2026-01-01', updatedAt: '2026-01-01',
};
const secondDictionary = {
  id: 'dictionary-2', name: 'Another dictionary', description: '', colour: 'sage', format: 'compendium',
  entryIds: ['shared-word'], createdAt: '2026-01-01', updatedAt: '2026-01-01',
};
const state = { entries: [entry], collections: [dictionary, secondDictionary] } as unknown as AppState;

describe('delete confirmations', () => {
  it('explains that exclusive dictionary words are removed while shared words remain', () => {
    const html = renderModal({ type: 'delete-collection', collectionId: dictionary.id }, state);
    expect(html).toContain('Delete this dictionary?');
    expect(html).toContain('1 word belongs only to this dictionary');
    expect(html).toContain('1 shared word will remain');
    expect(html).toContain('data-action="confirm-delete-collection"');
  });

  it('explains the scope of deleting a word', () => {
    const html = renderModal({ type: 'delete', entryId: entry.id }, state);
    expect(html).toContain('Delete this word?');
    expect(html).toContain('every dictionary containing it');
  });
});
