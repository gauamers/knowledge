import { describe, expect, it } from 'vitest';
import { sampleEntries } from '../data/sample-data';
import { searchEntries } from './search';

describe('searchEntries', () => {
  it('finds a headword without case sensitivity', () => {
    expect(searchEntries(sampleEntries, { query: 'ABANDONED' })).toHaveLength(1);
  });

  it('searches inside definitions and examples', () => {
    expect(searchEntries(sampleEntries, { query: 'hotel' }).map((entry) => entry.term)).toContain('check out');
  });

  it('filters by grammatical class', () => {
    expect(searchEntries(sampleEntries, { partOfSpeech: 'adjective' }).every((entry) => entry.partOfSpeech === 'adjective')).toBe(true);
  });

  it('can limit results to favourites', () => {
    expect(searchEntries(sampleEntries, { favouritesOnly: true }).every((entry) => entry.favourite)).toBe(true);
  });

  it('searches Cyrillic text without removing meaningful script marks', () => {
    const entries = [{ ...sampleEntries[0], term: 'ёлка', language: 'ru' }];
    expect(searchEntries(entries, { query: 'ёлка' })).toHaveLength(1);
    expect(searchEntries(entries, { query: 'елка' })).toHaveLength(0);
  });

  it('searches all Deep Study relation groups and their detailed content', () => {
    const source = sampleEntries[0];
    const entry = {
      ...source,
      term: 'luminous',
      definitions: [{
        ...source.definitions[0],
        synonyms: [{ term: 'radiant' }],
        antonyms: [{ term: 'lightless' }],
        phrasalVerbs: [{ term: 'fade away', definition: 'become faint', examples: [{ text: 'The glow faded away.' }] }],
        expressions: [{ term: 'once in a blue moon' }],
        collocations: [{ term: 'deeply luminous', notes: 'A strong descriptive pairing.' }],
        wordFamily: [{
          term: 'luminescence',
          senses: [{
            id: 'sense-luminescence',
            text: 'the emission of light',
            examples: [{ text: 'The material showed luminescence.' }],
          }],
        }],
      }],
    };
    for (const query of ['radiant', 'lightless', 'fade away', 'become faint', 'glow faded', 'once in a blue moon', 'descriptive pairing', 'luminescence', 'emission of light']) {
      expect(searchEntries([entry], { query })).toHaveLength(1);
    }
  });

  it('searches Arabic, Hebrew, Devanagari and CJK entries', () => {
    const terms = ['مَرْحَبًا', 'שלום', 'नमस्ते', '東京'];
    for (const term of terms) {
      const entries = [{ ...sampleEntries[0], term, language: 'und' }];
      expect(searchEntries(entries, { query: term })).toHaveLength(1);
    }
  });

  it('matches case according to the language tag', () => {
    const entries = [{ ...sampleEntries[0], term: 'ısı', language: 'tr' }];
    expect(searchEntries(entries, { query: 'ISI' })).toHaveLength(1);
  });

  it('preserves meaningful diacritics and matches canonically equivalent Unicode', () => {
    const entries = [{ ...sampleEntries[0], term: 'café', language: 'fr' }];
    expect(searchEntries(entries, { query: 'café' })).toHaveLength(1);
    expect(searchEntries(entries, { query: 'cafe' })).toHaveLength(0);
    expect(searchEntries(entries, { query: 'cafe\u0301' })).toHaveLength(1);
  });
});
