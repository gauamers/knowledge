import type {
  Definition, Entry, EntryDraft, LexicalRelation, PartOfSpeech, RelationSense,
} from './types';
import { canonicalLanguageTag, limitGraphemes, graphemeCount, splitLines } from './format';

const PARTS: PartOfSpeech[] = [
  'noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition',
  'conjunction', 'interjection', 'phrase', 'other', 'unspecified',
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

function cleanStringArray(value: unknown, maxItems = 160, maxLength = 360): string[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, maxItems).map((item) => cleanText(item, maxLength)).filter(Boolean);
}

function cleanExamples(value: unknown): Definition['examples'] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 80).map((example) => ({
    text: cleanText(example?.text, 3000),
    translation: cleanText(example?.translation, 3000) || undefined,
    context: cleanText(example?.context, 600) || undefined,
  })).filter((example) => example.text);
}

function cleanSenses(value: unknown): RelationSense[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 40).map((sense) => ({
    id: cleanText(sense?.id, 100) || makeId('sense'),
    text: cleanText(sense?.text, 6000),
    register: cleanText(sense?.register, 180) || undefined,
    region: cleanText(sense?.region, 180) || undefined,
    examples: cleanExamples(sense?.examples),
    notes: cleanText(sense?.notes, 3000) || undefined,
  })).filter((sense) => sense.text);
}

function cleanRelations(value: unknown): LexicalRelation[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 240).map((relation) => {
    const language = relation?.language ? canonicalLanguageTag(String(relation.language)) : undefined;
    const partOfSpeech = PARTS.includes(relation?.partOfSpeech) ? relation.partOfSpeech : undefined;
    return {
      term: cleanText(relation?.term, 240),
      nuance: cleanText(relation?.nuance, 1200) || undefined,
      definition: cleanText(relation?.definition, 12000) || undefined,
      examples: cleanExamples(relation?.examples),
      senses: cleanSenses(relation?.senses),
      pronunciation: cleanText(relation?.pronunciation, 240) || undefined,
      language,
      partOfSpeech,
      register: cleanText(relation?.register, 240) || undefined,
      region: cleanText(relation?.region, 240) || undefined,
      usageLabels: cleanStringArray(relation?.usageLabels, 40, 120),
      grammaticalPattern: cleanText(relation?.grammaticalPattern, 1000) || undefined,
      notes: cleanText(relation?.notes, 6000) || undefined,
      entryId: cleanText(relation?.entryId, 100) || undefined,
    };
  }).filter((relation) => relation.term);
}

function validRelation(value: unknown): value is LexicalRelation {
  if (!value || typeof value !== 'object') return false;
  const relation = value as LexicalRelation;
  return typeof relation.term === 'string'
    && (!relation.examples || (Array.isArray(relation.examples) && relation.examples.every((example) => typeof example.text === 'string')))
    && (!relation.senses || (Array.isArray(relation.senses) && relation.senses.every((sense) =>
      typeof sense.id === 'string'
      && typeof sense.text === 'string'
      && Array.isArray(sense.examples)
      && sense.examples.every((example) => typeof example.text === 'string'),
    )));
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
    text: cleanText(item.text, 12000),
    examples: cleanExamples(item.examples),
    synonyms: cleanRelations(item.synonyms),
    antonyms: cleanRelations(item.antonyms),
    phrasalVerbs: cleanRelations(item.phrasalVerbs),
    expressions: cleanRelations(item.expressions),
    collocations: cleanRelations(item.collocations),
    wordFamily: cleanRelations(item.wordFamily),
    context: cleanText(item.context, 2000) || undefined,
    register: cleanText(item.register, 240) || undefined,
  })).filter((item) => item.text);

  if (definitions.length === 0) errors.push('Each entry needs at least one completed definition.');
  const value: EntryDraft = {
    term,
    pronunciation: cleanText(input.pronunciation, 240),
    language: language ?? 'en-CA',
    partOfSpeech: PARTS.includes(input.partOfSpeech) ? input.partOfSpeech : 'other',
    level: cleanText(input.level, 80),
    definitions,
    inflections: cleanStringArray(input.inflections),
    collocations: cleanStringArray(input.collocations),
    phrases: cleanStringArray(input.phrases),
    wordFamily: cleanStringArray(input.wordFamily),
    register: cleanText(input.register, 240),
    notes: cleanText(input.notes, 12000),
    tags: cleanStringArray(input.tags, 80, 120),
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
      && definition.examples.every((example) => typeof example.text === 'string')
      && Array.isArray(definition.synonyms)
      && definition.synonyms.every(validRelation)
      && Array.isArray(definition.antonyms)
      && definition.antonyms.every(validRelation)
      && ['phrasalVerbs', 'expressions', 'collocations', 'wordFamily'].every((key) => {
        const group = definition[key as keyof Definition];
        return group === undefined || (Array.isArray(group) && group.every(validRelation));
      }),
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
