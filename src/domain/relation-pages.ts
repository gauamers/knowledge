import type { LexicalRelation } from './types';

export const RELATION_PAGE_SIZE = 8;

export interface RelationPage<T> {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
  start: number;
  end: number;
}

export function sortRelations(items: LexicalRelation[], locale = 'en-CA'): LexicalRelation[] {
  let collator: Intl.Collator;
  try {
    collator = new Intl.Collator(locale, { usage: 'sort', sensitivity: 'base', numeric: true, ignorePunctuation: false });
  } catch {
    collator = new Intl.Collator(undefined, { usage: 'sort', sensitivity: 'base', numeric: true });
  }
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => collator.compare(a.item.term, b.item.term) || a.index - b.index)
    .map(({ item }) => item);
}

export function paginateRelations<T>(
  items: T[],
  requestedPage: number,
  pageSize = RELATION_PAGE_SIZE,
): RelationPage<T> {
  const safeSize = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : RELATION_PAGE_SIZE;
  const pageCount = Math.max(1, Math.ceil(items.length / safeSize));
  const page = Number.isFinite(requestedPage)
    ? Math.min(pageCount - 1, Math.max(0, Math.floor(requestedPage)))
    : 0;
  const start = items.length ? page * safeSize : 0;
  const pageItems = items.slice(start, start + safeSize);
  return {
    items: pageItems,
    page,
    pageCount,
    total: items.length,
    start: items.length ? start + 1 : 0,
    end: start + pageItems.length,
  };
}
