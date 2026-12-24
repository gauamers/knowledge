import { describe, expect, it } from 'vitest';
import type { EntryDraft } from './types';
import { validateDraft } from './validation';

const baseDraft: EntryDraft = {
  term: 'to learn',
  pronunciation: '/lɜːn/',
  language: 'en-CA',
  partOfSpeech: 'verb',
  level: 'A2',
  definitions: [{ id: 'meaning-1', text: 'To gain knowledge or a skill through study or experience.', examples: [{ text: 'I learn something new every day.' }], synonyms: [], antonyms: [] }],
  inflections: ['learns', 'learned', 'learned', 'learning'],
  collocations: [],
  phrases: [],
  wordFamily: [],
  register: 'Neutral',
  notes: '',
  tags: [],
};

describe('validateDraft', () => {
  it('accepts a complete lexical entry', () => {
    const result = validateDraft(baseDraft);
    expect(result.valid).toBe(true);
    expect(result.value?.term).toBe('to learn');
  });

  it('rejects a missing headword', () => {
    const result = validateDraft({ ...baseDraft, term: '   ' });
    expect(result.valid).toBe(false);
    expect(result.errors.join(' ')).toContain('obrigatória');
  });

  it('rejects an empty definition list', () => {
    const result = validateDraft({ ...baseDraft, definitions: [] });
    expect(result.valid).toBe(false);
  });

  it('removes empty examples', () => {
    const result = validateDraft({
      ...baseDraft,
      definitions: [{ ...baseDraft.definitions[0], examples: [{ text: '   ' }, { text: 'A valid example.' }] }],
    });
    expect(result.value?.definitions[0].examples).toHaveLength(1);
  });
});
