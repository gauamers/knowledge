import { describe, expect, it } from 'vitest';
import type { AppModal, AppState } from '../core/app-state';
import type { Entry } from '../../domain/types';
import { DEFAULT_DICTIONARY_DISPLAY } from '../../domain/defaults';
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
  it('starts dictionary creation on the first setup page with only its essential choices', () => {
    const modal: AppModal = {
      type: 'collection',
      page: 0,
      draft: { name: '', description: '', colour: 'blue', format: 'compendium', display: { ...DEFAULT_DICTIONARY_DISPLAY } },
    };
    const html = renderModal(modal, { ...state, collections: [] } as AppState);
    expect(html).toContain('STEP 1 · THE BASICS');
    expect(html).toContain('DICTIONARY NAME');
    expect(html).toContain('DICTIONARY FORMAT');
    expect(html).toContain('data-action="collection-next-page"');
    expect(html).not.toContain('name="description"');
    expect(html).not.toContain('CONTENT TYPEFACE');
  });

  it('shows presentation and ordering on the second horizontal setup page', () => {
    const modal: AppModal = {
      type: 'collection',
      page: 1,
      draft: { name: 'Canadian English', description: '', colour: 'blue', format: 'compendium', display: { ...DEFAULT_DICTIONARY_DISPLAY } },
    };
    const html = renderModal(modal, { ...state, collections: [] } as AppState);
    expect(html).toContain('STEP 2 · PRESENTATION');
    expect(html).toContain('name="description"');
    expect(html).toContain('CONTENT TYPEFACE');
    expect(html).toContain('WORD HEADING SIZE');
    expect(html).toContain('ENTRY ORDER');
    expect(html).toContain('data-action="collection-previous-page"');
    expect(html).toContain('type="submit">');
    expect(html).not.toContain('name="format"');
  });

  it('locks the selected dictionary format while at least one word remains inside it', () => {
    const collection = {
      id: 'dictionary-1',
      name: 'Deep vocabulary',
      description: '',
      colour: 'blue',
      format: 'monograph' as const,
      entryIds: ['entry-to-die'],
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    };
    const modal: AppModal = {
      type: 'collection',
      collectionId: collection.id,
      draft: { name: collection.name, description: '', colour: 'blue', format: 'monograph', display: { ...DEFAULT_DICTIONARY_DISPLAY } },
    };
    const html = renderModal(modal, {
      ...state,
      collections: [collection],
    } as AppState);
    expect(html).toContain('FORMAT LOCKED');
    expect(html).toContain('Deep Study');
    expect(html).toContain('contains 1 word');
    expect(html).toContain('name="format" value="monograph"');
    expect(html).not.toContain('type="radio" name="format"');
  });

  it('allows the dictionary format to be changed again after the dictionary becomes empty', () => {
    const collection = {
      id: 'dictionary-empty',
      name: 'Empty dictionary',
      description: '',
      colour: 'blue',
      format: 'monograph' as const,
      entryIds: [],
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    };
    const modal: AppModal = {
      type: 'collection',
      collectionId: collection.id,
      draft: { name: collection.name, description: '', colour: 'blue', format: 'monograph', display: { ...DEFAULT_DICTIONARY_DISPLAY } },
    };
    const html = renderModal(modal, {
      ...state,
      collections: [collection],
    } as AppState);
    expect(html).toContain('class="dictionary-format-choices"');
    expect(html).toContain('type="radio" name="format" value="compendium"');
    expect(html).toContain('type="radio" name="format" value="monograph"');
    expect(html).not.toContain('FORMAT LOCKED');
  });

});

describe('donation modal', () => {
  it('offers only Pix and Wise with the configured receiving details', () => {
    const html = renderModal({ type: 'donations' }, state);
    expect(html).toContain('Support DICTIONARY');
    expect(html).toContain('b31bea2a-5133-480d-b767-0ded5a0ff832');
    expect(html).toContain('data-action="copy-donation-pix-key"');
    expect(html).toContain('href="https://wise.com/pay/me/marcoskauaf1"');
    expect(html).toContain('Continue with Wise');
    expect(html).not.toContain('PayPal');
    expect(html).not.toContain('credit card');
  });
});
