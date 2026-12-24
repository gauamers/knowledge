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
});
