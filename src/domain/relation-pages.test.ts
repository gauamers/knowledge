import { describe, expect, it } from 'vitest';
import type { LexicalRelation } from './types';
import { paginateRelations, sortRelations } from './relation-pages';

const terms: LexicalRelation[] = [
  { term: 'pass away' }, { term: 'die out' }, { term: 'bleed out' }, { term: 'kick off' },
  { term: 'die off' }, { term: 'fade away' }, { term: 'check out' }, { term: 'pass on' },
  { term: 'peg out' }, { term: 'pop off' }, { term: 'bite the dust' }, { term: 'buy the farm' },
];

describe('relation browsing', () => {
  it('sorts terms alphabetically using the selected language locale', () => {
    expect(sortRelations(terms, 'en-CA').map((item) => item.term)).toEqual([
      'bleed out', 'bite the dust', 'buy the farm', 'check out', 'die off', 'die out',
      'fade away', 'kick off', 'pass away', 'pass on', 'peg out', 'pop off',
    ]);
  });

  it('paginates large relationship groups without losing or repeating items', () => {
    const sorted = sortRelations(terms, 'en-CA');
    const first = paginateRelations(sorted, 0, 5);
    const second = paginateRelations(sorted, 1, 5);
    const third = paginateRelations(sorted, 2, 5);
    expect(first.items.map((item) => item.term)).toHaveLength(5);
    expect(second.items.map((item) => item.term)).toHaveLength(5);
    expect(third.items.map((item) => item.term)).toEqual(['pop off', 'peg out'].sort());
    expect(new Set([...first.items, ...second.items, ...third.items]).size).toBe(12);
  });

  it('clamps out-of-range pages and handles an empty group', () => {
    expect(paginateRelations(terms, 99, 5).page).toBe(2);
    expect(paginateRelations([], 4).pageCount).toBe(1);
    expect(paginateRelations([], 4).items).toEqual([]);
  });
});
