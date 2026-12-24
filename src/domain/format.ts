import type { PartOfSpeech } from './types';

export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character] ?? character;
  });
}

export function normalise(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .trim();
}

export function splitLines(value: string): string[] {
  return value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
}

export function parseRelations(value: string) {
  return splitLines(value).map((line) => {
    const [term, ...rest] = line.split('|');
    return { term: term.trim(), nuance: rest.join('|').trim() || undefined };
  }).filter((item) => item.term.length > 0);
}

export function labelForPartOfSpeech(value: PartOfSpeech): string {
  const labels: Record<PartOfSpeech, string> = {
    noun: 'Substantivo',
    verb: 'Verbo',
    adjective: 'Adjectivo',
    adverb: 'Advérbio',
    pronoun: 'Pronome',
    preposition: 'Preposição',
    conjunction: 'Conjunção',
    interjection: 'Interjeição',
    phrase: 'Expressão',
    other: 'Outro',
  };
  return labels[value];
}

export function shortDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(date);
}

export function pluralise(count: number, singular: string, plural = singular + 's'): string {
  return count === 1 ? singular : plural;
}
