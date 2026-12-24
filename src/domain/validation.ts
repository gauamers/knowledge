import type { Definition, Entry, EntryDraft, LexicalRelation, PartOfSpeech } from './types';
import { canonicalLanguageTag, limitGraphemes, graphemeCount, splitLines } from './format';

const PARTS: PartOfSpeech[] = [
  'noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition',
  'conjunction', 'interjection', 'phrase', 'other',
];

export function makeId(prefix = 'entry'): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return prefix + '_' + crypto.randomUUID();
  }
  return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
}

function cleanText(value: unknown, max = 12000): string {
  return typeof value === 'string' ? limitGraphemes(value.replace(/\u0000/g, '').trim(), max) : '';
}

function cleanStringArray(value: unknown, maxItems = 80, maxLength = 240): string[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, maxItems).map((item) => cleanText(item, maxLength)).filter(Boolean);
}

function cleanExamples(value: unknown): Definition['examples'] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 60).map((example) => ({
    text: cleanText(example?.text, 1200),
    translation: cleanText(example?.translation, 1200) || undefined,
    context: cleanText(example?.context, 240) || undefined,
  })).filter((example) => example.text);
}

function cleanRelations(value: unknown): LexicalRelation[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 120).map((relation) => {
    const language = relation?.language ? canonicalLanguageTag(String(relation.language)) : undefined;
    const partOfSpeech = PARTS.includes(relation?.partOfSpeech) ? relation.partOfSpeech : undefined;
    return {
      term: cleanText(relation?.term, 160),
      nuance: cleanText(relation?.nuance, 360) || undefined,
      definition: cleanText(relation?.definition, 4000) || undefined,
      examples: cleanExamples(relation?.examples),
      pronunciation: cleanText(relation?.pronunciation, 160) || undefined,
      language,
      partOfSpeech,
      register: cleanText(relation?.register, 120) || undefined,
      notes: cleanText(relation?.notes, 2000) || undefined,
      entryId: cleanText(relation?.entryId, 100) || undefined,
    };
  }).filter((relation) => relation.term);
}

export function validateDraft(input: EntryDraft): { valid: boolean; errors: string[]; value?: EntryDraft } {
  const errors: string[] = [];
  const rawTerm = typeof input.term === 'string' ? input.term.trim() : '';
  const term = cleanText(rawTerm, 120);
  if (!term) errors.push('A headword or expression is required.');
  if (graphemeCount(rawTerm) > 120) errors.push('The term exceeds the 120-character limit.');
  if (!PARTS.includes(input.partOfSpeech)) errors.push('Choose a valid part of speech.');
  const language = canonicalLanguageTag(String(input.language ?? ''));
  if (!language) errors.push('Enter a valid BCP 47 language tag, such as ru, ar, hi, or zh-Hans.');
  if (!Array.isArray(input.definitions) || input.definitions.length === 0) errors.push('Add at least one definition.');

  const definitions = (Array.isArray(input.definitions) ? input.definitions : []).slice(0, 30).map((item) => ({
    id: cleanText(item.id, 100) || makeId('meaning'),
    text: cleanText(item.text, 3000),
    examples: cleanExamples(item.examples),
    synonyms: cleanRelations(item.synonyms),
    antonyms: cleanRelations(item.antonyms),
    phrasalVerbs: cleanRelations(item.phrasalVerbs),
    expressions: cleanRelations(item.expressions),
    collocations: cleanRelations(item.collocations),
    wordFamily: cleanRelations(item.wordFamily),
    context: cleanText(item.context, 500) || undefined,
    register: cleanText(item.register, 120) || undefined,
  })).filter((item) => item.text);

  if (definitions.length === 0) errors.push('Each entry needs at least one completed definition.');
  const value: EntryDraft = {
    term,
    pronunciation: cleanText(input.pronunciation, 160),
    language: language ?? 'en-CA',
    partOfSpeech: PARTS.includes(input.partOfSpeech) ? input.partOfSpeech : 'other',
    level: cleanText(input.level, 40),
    definitions,
    inflections: cleanStringArray(input.inflections),
    collocations: cleanStringArray(input.collocations),
    phrases: cleanStringArray(input.phrases),
    wordFamily: cleanStringArray(input.wordFamily),
    register: cleanText(input.register, 120),
    notes: cleanText(input.notes, 6000),
    tags: cleanStringArray(input.tags, 40, 80),
  };

  return errors.length ? { valid: false, errors } : { valid: true, errors: [], value };
}

export function validateEntry(value: unknown): value is Entry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Entry;
  return typeof entry.id === 'string'
    && typeof entry.term === 'string'
    && typeof entry.language === 'string'
    && Boolean(canonicalLanguageTag(entry.language))
    && typeof entry.partOfSpeech === 'string'
    && PARTS.includes(entry.partOfSpeech)
    && Array.isArray(entry.definitions)
    && entry.definitions.length > 0
    && entry.definitions.every((definition: Definition) =>
      typeof definition.text === 'string'
      && Array.isArray(definition.examples)
      && Array.isArray(definition.synonyms)
      && Array.isArray(definition.antonyms)
      && ['phrasalVerbs', 'expressions', 'collocations', 'wordFamily'].every((key) =>
        definition[key as keyof Definition] === undefined || Array.isArray(definition[key as keyof Definition]),
      ),
    );
}

export function toEntry(draft: EntryDraft, existing?: Entry): Entry {
  const now = new Date().toISOString();
  return {
    id: existing?.id ?? makeId(),
    ...draft,
    favourite: existing?.favourite ?? false,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
}

export function textList(value: string): string[] {
  return splitLines(value);
}
