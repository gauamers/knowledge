import type { AppSettings, ContentFont, DictionaryDisplaySettings, InterfaceLanguage, PartOfSpeechOption, SmallTextFont } from './types';

export const INTERFACE_TEXT_SCALES = [0.9, 1, 1.12, 1.24, 1.5, 1.75, 2] as const;

export function normaliseInterfaceLanguage(value: unknown): InterfaceLanguage {
  return value === 'pt-BR' || value === 'es-AR' || value === 'en-CA' ? value : 'en-CA';
}

export function normaliseInterfaceTextScale(value: unknown): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 1;
  return INTERFACE_TEXT_SCALES.reduce((closest, candidate) =>
    Math.abs(candidate - numeric) < Math.abs(closest - numeric) ? candidate : closest,
  INTERFACE_TEXT_SCALES[0]);
}

export function normaliseSmallTextFont(value: unknown): SmallTextFont {
  return value === 'match' ? 'match' : 'legible';
}


export const DEFAULT_PART_OF_SPEECH_OPTIONS: PartOfSpeechOption[] = [
  { id: 'noun', label: 'Noun', description: 'Names a person, place, thing, or idea.' },
  { id: 'verb', label: 'Verb', description: 'Expresses an action, event, or state.' },
  { id: 'adjective', label: 'Adjective', description: 'Describes or identifies a noun or pronoun.' },
  { id: 'adverb', label: 'Adverb', description: 'Modifies a verb, adjective, or another adverb.' },
  { id: 'pronoun', label: 'Pronoun', description: 'Takes the place of a noun or noun phrase.' },
  { id: 'preposition', label: 'Preposition', description: 'Shows a relationship between words or phrases.' },
  { id: 'conjunction', label: 'Conjunction', description: 'Connects words, phrases, or clauses.' },
  { id: 'interjection', label: 'Interjection', description: 'Expresses a reaction, feeling, or sudden remark.' },
  { id: 'phrase', label: 'Phrase', description: 'A group of words functioning as one unit.' },
  { id: 'phrasal-verb', label: 'Phrasal verb', description: 'A verb combined with a particle or preposition.' },
  { id: 'expression', label: 'Expression', description: 'A fixed expression, idiom, or established saying.' },
  { id: 'other', label: 'Other', description: 'A category that does not fit the options above.' },
  { id: 'unspecified', label: 'Not specified yet', description: 'Use when the grammatical category is not known.' },
];

export const DEFAULT_DICTIONARY_DISPLAY: DictionaryDisplaySettings = {
  font: 'system',
  headingScale: 1,
  meaningScale: 1,
  exampleScale: 1,
  relationScale: 1,
  highContrast: false,
  sortBy: 'alphabetical',
  sortDirection: 'asc',
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  key: 'app',
  interfaceLanguage: 'en-CA',
  fontScale: 1,
  contentFont: 'system',
  smallTextFont: 'legible',
  lineSpacing: 'normal',
  theme: 'dark',
  highContrast: false,
  highSecondaryContrast: false,
  partOfSpeechOptions: DEFAULT_PART_OF_SPEECH_OPTIONS.map((option) => ({ ...option })),
  seeded: false,
};

export function normalisePartOfSpeechOptions(value: unknown): PartOfSpeechOption[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 30) {
    return DEFAULT_PART_OF_SPEECH_OPTIONS.map((option) => ({ ...option }));
  }
  const seen = new Set<string>();
  const result: PartOfSpeechOption[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as Partial<PartOfSpeechOption>;
    const id = typeof candidate.id === 'string' ? candidate.id.trim().slice(0, 80) : '';
    const label = typeof candidate.label === 'string' ? candidate.label.trim().slice(0, 60) : '';
    const description = typeof candidate.description === 'string' ? candidate.description.trim().replace(/[\r\n]+/g, ' ').slice(0, 150) : '';
    if (!id || !label || seen.has(id)) continue;
    seen.add(id);
    result.push({ id, label, description });
  }
  return result.length ? result.slice(0, 30) : DEFAULT_PART_OF_SPEECH_OPTIONS.map((option) => ({ ...option }));
}

export function normaliseDictionaryDisplay(value: unknown): DictionaryDisplaySettings {
  const source = value && typeof value === 'object' ? value as Partial<DictionaryDisplaySettings> : {};
  const scale = (candidate: unknown) => {
    const numeric = Number(candidate);
    return Number.isFinite(numeric) ? Math.min(2, Math.max(0.8, numeric)) : 1;
  };
  const fonts = ['system', 'serif', 'mono'];
  const sortOptions = ['alphabetical', 'created', 'updated', 'meanings', 'completeness'];
  return {
    font: fonts.includes(String(source.font)) ? source.font as ContentFont : 'system',
    headingScale: scale(source.headingScale),
    meaningScale: scale(source.meaningScale),
    exampleScale: scale(source.exampleScale),
    relationScale: scale(source.relationScale),
    highContrast: Boolean(source.highContrast),
    sortBy: sortOptions.includes(String(source.sortBy)) ? source.sortBy as DictionaryDisplaySettings['sortBy'] : 'alphabetical',
    sortDirection: source.sortDirection === 'desc' ? 'desc' : 'asc',
  };
}
