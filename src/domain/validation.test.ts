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
    expect(result.errors.join(' ')).toContain('required');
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

  it('accepts entries in Russian, Arabic, Hindi and Chinese language tags', () => {
    for (const language of ['ru', 'ar', 'hi', 'zh-Hans', 'he', 'ja']) {
      const result = validateDraft({ ...baseDraft, term: language === 'ar' ? 'مَرْحَبًا' : language === 'ru' ? 'ёлка' : language === 'hi' ? 'नमस्ते' : language === 'zh-Hans' ? '你好' : language === 'he' ? 'שלום' : 'こんにちは', language });
      expect(result.valid, language).toBe(true);
      expect(result.value?.language).toBe(language);
    }
  });

  it('preserves detailed relation definitions and examples for Deep Study entries', () => {
    const result = validateDraft({
      ...baseDraft,
      definitions: [{
        ...baseDraft.definitions[0],
        phrasalVerbs: [{ term: 'give up', nuance: 'stop trying', definition: 'To stop making an effort because success seems unlikely.', examples: [{ text: 'She refused to give up.' }] }],
        expressions: [{ term: 'pass away', definition: 'A polite expression meaning to die.' }],
      }],
    });
    expect(result.valid).toBe(true);
    expect(result.value?.definitions[0].phrasalVerbs?.[0].definition).toContain('stop making an effort');
    expect(result.value?.definitions[0].phrasalVerbs?.[0].examples?.[0].text).toBe('She refused to give up.');
    expect(result.value?.definitions[0].expressions?.[0].term).toBe('pass away');
  });

  it('preserves complex graphemes and emoji during validation', () => {
    const term = '👩🏽‍💻';
    const result = validateDraft({ ...baseDraft, term });
    expect(result.value?.term).toBe(term);
  });


describe('Deep Study relation records', () => {
  it('preserves regional labels, usage notes, multiple senses and long examples', () => {
    const result = validateDraft({
      ...baseDraft,
      definitions: [{
        ...baseDraft.definitions[0],
        phrasalVerbs: [{
          term: 'check out',
          definition: 'To die in informal North American usage.',
          register: 'Informal',
          region: 'North American',
          usageLabels: ['colloquial', 'euphemistic'],
          grammaticalPattern: 'check out; check out peacefully',
          examples: [{ text: 'His grandfather checked out peacefully.' }],
          senses: [{
            id: 'sense-hotel',
            text: 'To leave a hotel after settling the bill.',
            register: 'Neutral',
            region: 'International English',
            examples: [{ text: 'We checked out before noon.' }],
          }],
        }],
      }],
    });
    expect(result.valid).toBe(true);
    const relation = result.value?.definitions[0].phrasalVerbs?.[0];
    expect(relation?.region).toBe('North American');
    expect(relation?.usageLabels).toEqual(['colloquial', 'euphemistic']);
    expect(relation?.senses?.[0].text).toContain('leave a hotel');
    expect(relation?.senses?.[0].examples[0].text).toBe('We checked out before noon.');
  });
});
