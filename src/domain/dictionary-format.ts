import type { Collection, Entry } from './types';

/** Counts saved entries that are actually linked to a dictionary. */
export function getDictionaryWordCount(
  collection: Pick<Collection, 'entryIds'>,
  entries: readonly Pick<Entry, 'id'>[],
): number {
  const linkedIds = new Set(collection.entryIds);
  return entries.reduce((count, entry) => count + (linkedIds.has(entry.id) ? 1 : 0), 0);
}

export function isDictionaryFormatLocked(
  collection: Pick<Collection, 'entryIds'>,
  entries: readonly Pick<Entry, 'id'>[],
): boolean {
  return getDictionaryWordCount(collection, entries) > 0;
}
