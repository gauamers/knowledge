import type { Entry, LexicalRelation, PartOfSpeech } from './types';
import { normalise } from './format';

export interface SearchOptions {
  query?: string;
  partOfSpeech?: PartOfSpeech | 'all';
  language?: string | 'all';
  favouritesOnly?: boolean;
  sort?: 'alphabetical' | 'newest' | 'oldest';
}

const RELATION_GROUPS = [
  'synonyms', 'antonyms', 'phrasalVerbs', 'expressions', 'collocations', 'wordFamily',
] as const;

function exampleText(examples: readonly { text: string; translation?: string; context?: string }[] | undefined): string[] {
  return (examples ?? []).flatMap((example) => [
    example.text,
    example.translation ?? '',
    example.context ?? '',
  ]);
}

function relationText(relations: readonly LexicalRelation[] | undefined): string[] {
  return (relations ?? []).flatMap((relation) => [
    relation.term,
    relation.nuance ?? '',
    relation.definition ?? '',
    relation.pronunciation ?? '',
    relation.register ?? '',
    relation.region ?? '',
    relation.grammaticalPattern ?? '',
    relation.notes ?? '',
    ...(relation.usageLabels ?? []),
    ...exampleText(relation.examples),
    ...(relation.senses ?? []).flatMap((sense) => [
      sense.text,
      sense.register ?? '',
      sense.region ?? '',
      sense.notes ?? '',
      ...exampleText(sense.examples),
    ]),
  ]);
}

export function searchEntries(entries: Entry[], options: SearchOptions = {}): Entry[] {
  const rawQuery = options.query ?? '';
  const locale = options.language && options.language !== 'all'
    ? options.language
    : entries.find((entry) => entry.language && entry.language !== 'other')?.language;
  let collator: Intl.Collator;
  try {
    collator = new Intl.Collator(locale, { sensitivity: 'base', numeric: true, usage: 'sort' });
  } catch {
    collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true, usage: 'sort' });
  }

  return entries.filter((entry) => {
    if (options.partOfSpeech && options.partOfSpeech !== 'all' && entry.partOfSpeech !== options.partOfSpeech) return false;
    if (options.language && options.language !== 'all' && entry.language !== options.language) return false;
    if (options.favouritesOnly && !entry.favourite) return false;
    if (!rawQuery.trim()) return true;

    const entryLocale = entry.language && entry.language !== 'other' ? entry.language : undefined;
    const query = normalise(rawQuery, entryLocale);
    const content = [
      entry.term,
      entry.pronunciation,
      entry.notes,
      entry.register,
      ...entry.tags,
      ...entry.collocations,
      ...entry.phrases,
      ...entry.wordFamily,
      ...entry.definitions.flatMap((definition) => [
        definition.text,
        definition.context ?? '',
        definition.register ?? '',
        ...exampleText(definition.examples),
        ...RELATION_GROUPS.flatMap((group) => relationText(definition[group])),
      ]),
    ].filter(Boolean).join(' ');
    return normalise(content, entryLocale).includes(query);
  }).sort((a, b) => {
    if (options.sort === 'newest') return b.updatedAt.localeCompare(a.updatedAt);
    if (options.sort === 'oldest') return a.updatedAt.localeCompare(b.updatedAt);
    return collator.compare(a.term, b.term);
  });
}

export function countByPartOfSpeech(entries: Entry[]): Partial<Record<PartOfSpeech, number>> {
  return entries.reduce<Partial<Record<PartOfSpeech, number>>>((counts, entry) => {
    counts[entry.partOfSpeech] = (counts[entry.partOfSpeech] ?? 0) + 1;
    return counts;
  }, {});
}
