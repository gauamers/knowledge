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
      context: 'Used as a neutral description of the end of life.',
      register: 'Neutral',
      synonyms: [
        { term: 'pass away', nuance: 'A gentler expression.', definition: 'To die, often used as a considerate euphemism.', examples: [{ text: 'Her grandfather passed away peacefully.' }] },
        { term: 'perish', nuance: 'More formal.' },
      ],
      antonyms: [{ term: 'live', definition: 'To remain alive.' }],
      phrasalVerbs: [
        { term: 'die out', definition: 'To become extinct or disappear gradually.', examples: [{ text: 'The tradition slowly died out.' }] },
        { term: 'bleed out', nuance: 'Death caused by severe blood loss.', definition: 'To die as a result of severe blood loss.', region: 'International English', register: 'Medical / literal', usageLabels: ['cause of death'], examples: [{ text: 'The wounded soldier bled out before medical help arrived.' }] },
        { term: 'check out', definition: 'An informal North American expression meaning to die.', region: 'North American', register: 'Informal', senses: [{ id: 'sense-1', text: 'To leave a hotel after settling the bill.', examples: [{ text: 'We checked out before noon.' }] }] },
      ],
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
    expect(html).not.toContain('relation-group-card');
    expect(html).not.toContain('Browse 3 phrasal verbs');
  });

  it('shows a compact preview and opens a dedicated browser for each Deep Study relation group', () => {
    const html = renderEntry(makeEntry(), 'auto', { format: 'monograph' });
    expect(html).toContain('DEEP STUDY');
    expect(html).toContain('DEFINITION · SENSE 1');
    expect(html).toContain('USAGE CONTEXT');
    expect(html).toContain('Neutral');
    expect(html).not.toContain('Pronunciation not recorded');
    expect(html).toContain('RELATIONSHIP INDEX');
    expect(html).toContain('Browse 3 phrasal verbs');
    expect(html).toContain('data-action="open-relation-browser"');
    expect(html).toContain('bleed out');
    expect(html).toContain('check out');
    expect(html).not.toContain('Swipe sideways');
  });
});
