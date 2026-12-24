import { describe, expect, it } from 'vitest';
import type { AppModal, AppState } from '../core/app-state';
import type { Entry } from '../../domain/types';
import { renderModal } from './modal-renderer';

function makeEntry(): Entry {
  const names = [
    'pop off', 'die out', 'pass away', 'bleed out', 'fade away',
    'check out', 'die off', 'kick off', 'pass on', 'peg out',
  ];
  return {
    id: 'entry-to-die', term: 'to die', pronunciation: '/daɪ/', language: 'en-CA',
    partOfSpeech: 'verb', level: '',
    definitions: [{
      id: 'meaning-1',
      text: 'To stop living.',
      examples: [],
      synonyms: [],
      antonyms: [],
      phrasalVerbs: names.map((term) => ({
        term,
        definition: 'A detailed definition of ' + term + '.',
        examples: [{ text: 'A complete example using ' + term + '.' }],
        register: 'Informal',
        region: 'North American',
      })),
    }],
    inflections: [], collocations: [], phrases: [], wordFamily: [],
    register: '', notes: '', tags: [], favourite: false,
    createdAt: '2026-01-01', updatedAt: '2026-01-01',
  };
}

const state = { entries: [makeEntry()], settings: { writingDirection: 'auto' } } as unknown as AppState;

describe('relationship browser panels', () => {
  it('shows an alphabetically sorted first page with previews and pagination', () => {
    const modal: AppModal = { type: 'relation-browser', entryId: 'entry-to-die', meaningIndex: 0, kind: 'phrasalVerbs', page: 0 };
    const html = renderModal(modal, state);
    expect(html).toContain('Phrasal verbs');
    expect(html).toContain('bleed out');
    expect(html).toContain('check out');
    expect(html).toContain('Showing 1–8 of 10');
    expect(html).toContain('Page 1 of 2');
    expect(html).not.toContain('peg out');
  });

  it('shows the next alphabetical page without duplicating the previous page', () => {
    const modal: AppModal = { type: 'relation-browser', entryId: 'entry-to-die', meaningIndex: 0, kind: 'phrasalVerbs', page: 1 };
    const html = renderModal(modal, state);
    expect(html).toContain('Page 2 of 2');
    expect(html).toContain('peg out');
    expect(html).toContain('pop off');
    expect(html).not.toContain('bleed out');
  });

  it('renders complete relationship records with labels, examples and additional senses', () => {
    const modal: AppModal = {
      type: 'relation',
      sourceLanguage: 'en-CA',
      relation: {
        term: 'check out',
        definition: 'To die in informal North American usage.',
        register: 'Informal',
        region: 'North American',
        usageLabels: ['colloquial', 'euphemistic'],
        examples: [{ text: 'His grandfather checked out peacefully.' }],
        senses: [{
          id: 'sense-1',
          text: 'To leave a hotel after settling the bill.',
          examples: [{ text: 'We checked out before noon.' }],
        }],
      },
    };
    const html = renderModal(modal, state);
    expect(html).toContain('DEFINITION IN THIS CONTEXT');
    expect(html).toContain('colloquial');
    expect(html).toContain('His grandfather checked out peacefully.');
    expect(html).toContain('OTHER RECORDED SENSES');
    expect(html).toContain('We checked out before noon.');
  });
});
