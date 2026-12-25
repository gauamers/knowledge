import type { AppSettings, DictionaryDisplaySettings, PartOfSpeechOption } from './types';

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
  lineSpacing: 'normal',
  theme: 'dark',
  highContrast: false,
  highSecondaryContrast: false,
  partOfSpeechOptions: DEFAULT_PART_OF_SPEECH_OPTIONS.map((option) => ({ ...option })),
  seeded: false,
};
