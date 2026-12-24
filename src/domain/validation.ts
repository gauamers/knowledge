import type { Definition, Entry, EntryDraft, LanguageCode, PartOfSpeech } from './types';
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

export function validateDraft(input: EntryDraft): { valid: boolean; errors: string[]; value?: EntryDraft } {
  const errors: string[] = [];
  const rawTerm = typeof input.term === 'string' ? input.term.trim() : '';
  const term = cleanText(rawTerm, 120);
  if (!term) errors.push('A palavra ou expressão é obrigatória.');
  if (graphemeCount(rawTerm) > 120) errors.push('O termo ultrapassa o limite de 120 caracteres visíveis.');
  if (!PARTS.includes(input.partOfSpeech)) errors.push('Seleccione uma classe gramatical válida.');
  const language = canonicalLanguageTag(String(input.language ?? ''));
  if (!language) errors.push('Indica um código de idioma BCP 47 válido, como ru, ar, hi ou zh-Hans.');
  if (!Array.isArray(input.definitions) || input.definitions.length === 0) {
    errors.push('Adicione pelo menos uma definição.');
  }
  const definitions = (Array.isArray(input.definitions) ? input.definitions : []).slice(0, 30).map((item) => ({
    id: cleanText(item.id, 100) || makeId('meaning'),
    text: cleanText(item.text, 3000),
    examples: Array.isArray(item.examples) ? item.examples.slice(0, 40).map((example) => ({
      text: cleanText(example.text, 1200),
      translation: cleanText(example.translation, 1200) || undefined,
      context: cleanText(example.context, 240) || undefined,
    })).filter((example) => example.text) : [],
    synonyms: Array.isArray(item.synonyms) ? item.synonyms.slice(0, 60).map((relation) => ({
      term: cleanText(relation.term, 120),
      nuance: cleanText(relation.nuance, 240) || undefined,
    })).filter((relation) => relation.term) : [],
    antonyms: Array.isArray(item.antonyms) ? item.antonyms.slice(0, 60).map((relation) => ({
      term: cleanText(relation.term, 120),
      nuance: cleanText(relation.nuance, 240) || undefined,
    })).filter((relation) => relation.term) : [],
    context: cleanText(item.context, 500) || undefined,
    register: cleanText(item.register, 120) || undefined,
  })).filter((item) => item.text);

  if (definitions.length === 0) errors.push('Cada entrada precisa de uma definição preenchida.');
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
      && Array.isArray(definition.antonyms),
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
