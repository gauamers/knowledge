import { describe, expect, it } from 'vitest';
import type { Collection, Entry } from '../../domain/types';
import { renderLibrary } from './library';

const entry: Entry = {
  id: 'entry-1',
  term: 'clarity',
  pronunciation: '',
  language: 'en-CA',
  partOfSpeech: 'noun',
  level: '',
  definitions: [{ id: 'meaning-1', text: 'The quality of being clear.', examples: [], synonyms: [], antonyms: [] }],
  inflections: [],
  collocations: [],
  phrases: [],
  wordFamily: [],
  register: '',
  notes: '',
  tags: [],
  favourite: false,
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
};

const collection: Collection = {
  id: 'collection-1',
  name: 'My vocabulary',
  description: '',
  colour: 'blue',
  format: 'compendium',
  entryIds: ['entry-1'],
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
};

describe('dictionary home and collection detail', () => {
  it('opens a collection in the Dictionaries area rather than showing the global search view', () => {
    const html = renderLibrary([collection], [entry], 'auto', collection.id);
    expect(html).toContain('QUICK REFERENCE DICTIONARY');
    expect(html).toContain('data-action="back-to-collections"');
    expect(html).toContain('data-action="open-entry"');
    expect(html).toContain('data-action="delete-entry"');
    expect(html).not.toContain('data-action="edit-collection"');
    expect(html).not.toContain('data-action="edit-collection-display"');
    expect(html).not.toContain('data-action="delete-collection"');
    expect(html).not.toContain('data-search-input');
    expect(html).not.toContain('DICTIONARY INDEX');
  });

  it('treats older dictionaries without a format as Quick Reference', () => {
    const legacy = { ...collection, format: undefined };
    const html = renderLibrary([legacy], [entry], 'auto', legacy.id);
    expect(html).toContain('QUICK REFERENCE DICTIONARY');
  });

  it('keeps the two dictionary formats visible in the library cards', () => {
    const deep = { ...collection, id: 'collection-deep', format: 'monograph' as const, name: 'Deep vocabulary' };
    const html = renderLibrary([collection, deep], [entry], 'auto');
    expect(html).toContain('QUICK REFERENCE');
    expect(html).toContain('DEEP STUDY');
    expect(html).not.toContain('collection-card__edit');
  });

  it('keeps the home focused on dictionaries instead of the statistics dashboard', () => {
    const html = renderLibrary([], [], 'auto');
    expect(html).not.toContain('YOUR PERSONAL LEXICAL LIBRARY');
    expect(html).not.toContain('A home for');
    expect(html).not.toContain('YOUR LIBRARY');
    expect(html).not.toContain('DICTIONARIES</span><strong>');
    expect(html).not.toContain('MEANINGS</span><strong>');
    expect(html).not.toContain('FAVOURITES</span><strong>');
    expect(html).toContain('Your dictionaries');
    expect(html).toContain('Create your first dictionary');
  });
});
