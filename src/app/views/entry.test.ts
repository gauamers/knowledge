import { describe, expect, it } from 'vitest';
import type { Entry } from '../../domain/types';
import { renderEntry } from './entry';

function makeEntry(): Entry {
  return {
    id: 'entry-to-die',
    term: 'to die',
    pronunciation: '/daɪ/',
    language: 'en-CA',
    partOfSpeech: 'verb',
    level: '',
    definitions: [{
      id: 'meaning-1',
      text: 'To stop living.',
      examples: [{ text: 'The plant died in the heat.' }],
      synonyms: [
        { term: 'pass away', nuance: 'A gentler expression.', definition: 'To die, often used as a considerate euphemism.', examples: [{ text: 'Her grandfather passed away peacefully.' }] },
        { term: 'perish', nuance: 'More formal.' },
      ],
      antonyms: [{ term: 'live', definition: 'To remain alive.' }],
      phrasalVerbs: [{ term: 'die out', definition: 'To become extinct or disappear gradually.', examples: [{ text: 'The tradition slowly died out.' }] }],
      expressions: [],
      collocations: [],
      wordFamily: [],
    }],
    inflections: ['dies', 'died', 'dying'],
    collocations: [],
    phrases: [],
    wordFamily: [],
    register: '',
    notes: '',
    tags: [],
    favourite: false,
    createdAt: '2026-01-01',
    updatedAt: '2026-01-02',
  };
}

describe('dictionary reading formats', () => {
  it('keeps Quick Reference concise and inline', () => {
    const html = renderEntry(makeEntry(), 'auto', { format: 'compendium' });
    expect(html).toContain('QUICK REFERENCE');
    expect(html).toContain('pass away');
    expect(html).not.toContain('relation-page');
    expect(html).not.toContain('Swipe sideways');
  });

  it('renders Deep Study relations as horizontal pages that open detailed panels', () => {
    const html = renderEntry(makeEntry(), 'auto', { format: 'monograph' });
    expect(html).toContain('DEEP STUDY');
    expect(html).toContain('RELATIONSHIP INDEX');
    expect(html).toContain('data-action="open-relation"');
    expect(html).toContain('data-kind="phrasalVerbs"');
    expect(html).toContain('relation-page__number');
    expect(html).toContain('Swipe sideways');
  });
});
