import type { Entry, PartOfSpeech } from './types';
import { normalise } from './format';

export interface SearchOptions {
  query?: string;
  partOfSpeech?: PartOfSpeech | 'all';
  language?: string | 'all';
  favouritesOnly?: boolean;
  sort?: 'alphabetical' | 'newest' | 'oldest';
}

export function searchEntries(entries: Entry[], options: SearchOptions = {}): Entry[] {
  const query = normalise(options.query ?? '');
  return entries.filter((entry) => {
    if (options.partOfSpeech && options.partOfSpeech !== 'all' && entry.partOfSpeech !== options.partOfSpeech) return false;
    if (options.language && options.language !== 'all' && entry.language !== options.language) return false;
    if (options.favouritesOnly && !entry.favourite) return false;
    if (!query) return true;
    const content = [
      entry.term, entry.pronunciation, entry.notes, entry.register,
      ...entry.tags, ...entry.collocations, ...entry.phrases, ...entry.wordFamily,
      ...entry.definitions.flatMap((definition) => [
        definition.text, definition.context, definition.register,
        ...definition.examples.map((example) => example.text + ' ' + (example.translation ?? '')),
        ...definition.synonyms.flatMap((item) => [item.term, item.nuance]),
        ...definition.antonyms.flatMap((item) => [item.term, item.nuance]),
      ]),
    ].filter(Boolean).join(' ');
    return normalise(content).includes(query);
  }).sort((a, b) => {
    if (options.sort === 'newest') return b.updatedAt.localeCompare(a.updatedAt);
    if (options.sort === 'oldest') return a.updatedAt.localeCompare(b.updatedAt);
    return a.term.localeCompare(b.term, undefined, { sensitivity: 'base' });
  });
}

export function countByPartOfSpeech(entries: Entry[]): Partial<Record<PartOfSpeech, number>> {
  return entries.reduce<Partial<Record<PartOfSpeech, number>>>((counts, entry) => {
    counts[entry.partOfSpeech] = (counts[entry.partOfSpeech] ?? 0) + 1;
    return counts;
  }, {});
}
