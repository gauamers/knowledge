import type { InterfaceTheme } from './theme-registry';

export type PartOfSpeech = string;
export type LanguageCode = string;
export type WritingDirection = 'auto' | 'ltr' | 'rtl';
export type ContentFont = 'system' | 'serif' | 'mono';
export type SmallTextFont = 'legible' | 'match';
export type InterfaceLanguage = 'en-CA' | 'pt-BR' | 'es-AR';
export type LineSpacing = 'compact' | 'normal' | 'relaxed';
export type DictionarySortBy = 'alphabetical' | 'created' | 'updated' | 'meanings' | 'completeness';
export type SortDirection = 'asc' | 'desc';
export type { InterfaceTheme };
export type DictionaryFormat = 'compendium' | 'monograph';
export type RelationGroupKey = 'synonyms' | 'antonyms' | 'phrasalVerbs' | 'expressions' | 'collocations' | 'wordFamily';

export interface PartOfSpeechOption {
  id: string;
  label: string;
  description: string;
}

export interface DictionaryDisplaySettings {
  font: ContentFont;
  headingScale: number;
  meaningScale: number;
  exampleScale: number;
  relationScale: number;
  highContrast: boolean;
  sortBy: DictionarySortBy;
  sortDirection: SortDirection;
}

export interface Example {
  text: string;
  translation?: string;
  context?: string;
}

export interface RelationSense {
  id: string;
  text: string;
  register?: string;
  region?: string;
  examples: Example[];
  notes?: string;
}

export interface LexicalRelation {
  term: string;
  nuance?: string;
  /** Primary sense in the context of the parent headword. */
  definition?: string;
  examples?: Example[];
  /** Additional senses of this related item, each with its own examples. */
  senses?: RelationSense[];
  pronunciation?: string;
  language?: LanguageCode;
  partOfSpeech?: PartOfSpeech;
  register?: string;
  region?: string;
  usageLabels?: string[];
  grammaticalPattern?: string;
  notes?: string;
  entryId?: string;
}

export interface Definition {
  id: string;
  text: string;
  examples: Example[];
  synonyms: LexicalRelation[];
  antonyms: LexicalRelation[];
  phrasalVerbs?: LexicalRelation[];
  expressions?: LexicalRelation[];
  collocations?: LexicalRelation[];
  wordFamily?: LexicalRelation[];
  context?: string;
  register?: string;
}

export interface Entry {
  id: string;
  term: string;
  pronunciation: string;
  language: LanguageCode;
  partOfSpeech: PartOfSpeech;
  level: string;
  definitions: Definition[];
  inflections: string[];
  collocations: string[];
  phrases: string[];
  wordFamily: string[];
  register: string;
  notes: string;
  tags: string[];
  favourite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  colour: string;
  /** Missing on older local libraries; those remain Quick Reference dictionaries. */
  format?: DictionaryFormat;
  /** Per-dictionary content presentation. Missing values use the stable defaults. */
  display?: DictionaryDisplaySettings;
  entryIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  key: 'app';
  interfaceLanguage: InterfaceLanguage;
  fontScale: number;
  contentFont?: ContentFont;
  smallTextFont?: SmallTextFont;
  lineSpacing?: LineSpacing;
  theme?: InterfaceTheme;
  highContrast?: boolean;
  highSecondaryContrast?: boolean;
  partOfSpeechOptions: PartOfSpeechOption[];
  seeded: boolean;
  lastBackupAt?: string;
}

export interface BackupEnvelope {
  format: 'personal-dictionary-backup' | 'lexora-backup' | 'knowledge-backup';
  schemaVersion: 1;
  exportedAt: string;
  entries: Entry[];
  collections: Collection[];
  settings: AppSettings;
}

export type AppView = 'library' | 'dictionary' | 'entry' | 'exercises' | 'settings';

export interface EntryDraft {
  term: string;
  pronunciation: string;
  language: LanguageCode;
  partOfSpeech: PartOfSpeech;
  level: string;
  definitions: Definition[];
  inflections: string[];
  collocations: string[];
  phrases: string[];
  wordFamily: string[];
  register: string;
  notes: string;
  tags: string[];
}
