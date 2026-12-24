import { describe, expect, it } from 'vitest';
import { getDictionaryWordCount, isDictionaryFormatLocked } from './dictionary-format';

describe('dictionary format occupancy', () => {
  it('locks the format when at least one saved entry belongs to the dictionary', () => {
    const collection = { entryIds: ['word-1', 'word-2'] };
    const entries = [{ id: 'word-1' }, { id: 'word-2' }, { id: 'unassigned' }];
    expect(getDictionaryWordCount(collection, entries)).toBe(2);
    expect(isDictionaryFormatLocked(collection, entries)).toBe(true);
  });

  it('unlocks the format when no saved entry belongs to the dictionary', () => {
    const collection = { entryIds: ['stale-id'] };
    const entries = [{ id: 'word-1' }];
    expect(getDictionaryWordCount(collection, entries)).toBe(0);
    expect(isDictionaryFormatLocked(collection, entries)).toBe(false);
  });
});
