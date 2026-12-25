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

/**
 * Canonical Unicode normalisation for search. Preserve combining marks in
 * every writing system; NFC makes canonically equivalent spellings compare.
 */
export function normalise(value: string, locale?: string): string {
  let lowered: string;
  try {
    lowered = locale ? value.toLocaleLowerCase(locale) : value.toLocaleLowerCase();
  } catch {
    // Some browsers ship incomplete locale data even when the tag itself is valid.
    lowered = value.toLocaleLowerCase();
  }
  return lowered.normalize('NFC').trim();
}

interface GraphemeSegmenter {
  segment(input: string): Iterable<{ segment: string }>;
}
type GraphemeSegmenterConstructor = new (
  locales?: string | string[],
  options?: { granularity: 'grapheme' },
) => GraphemeSegmenter;

function createGraphemeSegmenter(): GraphemeSegmenter | undefined {
  const Segmenter = (Intl as unknown as { Segmenter?: GraphemeSegmenterConstructor }).Segmenter;
  return Segmenter ? new Segmenter(undefined, { granularity: 'grapheme' }) : undefined;
}

/** Best-effort grapheme fallback for browsers without Intl.Segmenter. */
function fallbackGraphemes(value: string): string[] {
  const codePoints = Array.from(value);
  const clusters: string[] = [];
  const isMark = (character: string) => /\p{M}/u.test(character);
  const isVariation = (character: string) => /[\uFE00-\uFE0F]|[\u{E0100}-\u{E01EF}]/u.test(character);
  const isModifier = (character: string) => /[\u{1F3FB}-\u{1F3FF}]/u.test(character);
  const isRegional = (character: string) => /[\u{1F1E6}-\u{1F1FF}]/u.test(character);
  const isEmojiTag = (character: string) => /[\u{E0020}-\u{E007F}]/u.test(character);

  for (const character of codePoints) {
    const previous = clusters[clusters.length - 1] ?? '';
    const previousPoints = Array.from(previous);
    const previousLast = previousPoints[previousPoints.length - 1] ?? '';
    const regionalCount = previousPoints.filter(isRegional).length;
    const joinPrevious = previous.length > 0 && (
      isMark(character) ||
      isVariation(character) ||
      isModifier(character) ||
      isEmojiTag(character) ||
      character === '\u200D' ||
      previousLast === '\u200D' ||
      (isRegional(character) && isRegional(previousLast) && regionalCount % 2 === 1)
    );

    if (joinPrevious) clusters[clusters.length - 1] += character;
    else clusters.push(character);
  }
  return clusters;
}

/** Count user-perceived characters instead of UTF-16 code units. */
export function graphemeCount(value: string): number {
  const segmenter = createGraphemeSegmenter();
  return segmenter
    ? Array.from(segmenter.segment(value)).length
    : fallbackGraphemes(value).length;
}

/** Truncate without splitting supported grapheme clusters or surrogate pairs. */
export function limitGraphemes(value: string, maximum: number): string {
  const segmenter = createGraphemeSegmenter();
  const segments = segmenter
    ? Array.from(segmenter.segment(value)).map((part) => part.segment)
    : fallbackGraphemes(value);
  return segments.slice(0, maximum).join('');
}

/** Return the first complete grapheme, including combining marks and emoji sequences. */
export function firstGrapheme(value: string): string {
  return limitGraphemes(value, 1);
}

/**
 * Best-effort writing-system inference for content metadata.
 * It recognises scripts, not the exact spoken language; Latin text therefore
 * keeps the supplied default rather than pretending to identify English/French/etc.
 */
export function inferLanguageTagFromScript(value: string, fallback = 'en-CA'): string {
  const text = value.normalize('NFC');
  if (!text.trim()) return fallback;
  const scriptRules: Array<[RegExp, string]> = [
    [/\\p{Script=Arabic}/u, 'ar'],
    [/\\p{Script=Hebrew}/u, 'he'],
    [/\\p{Script=Cyrillic}/u, 'ru'],
    [/\\p{Script=Devanagari}/u, 'hi'],
    [/\\p{Script=Greek}/u, 'el'],
    [/\\p{Script=Hangul}/u, 'ko'],
    [/\\p{Script=Hiragana}|\\p{Script=Katakana}/u, 'ja'],
    [/\\p{Script=Han}/u, 'zh-Hans'],
  ];
  for (const [pattern, tag] of scriptRules) {
    if (pattern.test(text)) return tag;
  }
  return fallback;
}

export function displayLanguageName(tag: string): string {
  try {
    return new Intl.DisplayNames(['en-CA'], { type: 'language' }).of(tag) ?? tag;
  } catch {
    return tag;
  }
}

/** Validate and canonicalise a BCP 47 language tag without a closed language list. */
export function canonicalLanguageTag(value: string): string | undefined {
  const tag = value.trim();
  if (!tag || tag.length > 35) return undefined;
  if (tag.toLowerCase() === 'other') return 'other';

  try {
    return Intl.getCanonicalLocales(tag)[0];
  } catch {
    return undefined;
  }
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

export function labelForPartOfSpeech(value: PartOfSpeech, options: readonly { id: string; label: string }[] = []): string {
  const custom = options.find((option) => option.id === value);
  if (custom) return custom.label;
  const labels: Record<string, string> = {
    noun: 'Noun',
    verb: 'Verb',
    adjective: 'Adjective',
    adverb: 'Adverb',
    pronoun: 'Pronoun',
    preposition: 'Preposition',
    conjunction: 'Conjunction',
    interjection: 'Interjection',
    phrase: 'Phrase',
    'phrasal-verb': 'Phrasal verb',
    expression: 'Expression',
    other: 'Other',
    unspecified: 'Not specified',
  };
  return labels[value] ?? value.replace(/[-_]+/g, ' ').replace(/\\b\\w/g, (letter) => letter.toUpperCase());
}

export function shortDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', { day: '2-digit', month: 'short' }).format(date);
}

export function pluralise(count: number, singular: string, plural = singular + 's'): string {
  return count === 1 ? singular : plural;
}
