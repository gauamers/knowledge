export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'pronoun'
  | 'preposition'
  | 'conjunction'
  | 'interjection'
  | 'phrase'
  | 'other';

/** BCP 47 language tag. Kept open so users can create lexicons in any language. */
export type LanguageCode = string;
export type WritingDirection = 'auto' | 'ltr' | 'rtl';
export type ContentFont = 'system' | 'serif' | 'mono';
export type LineSpacing = 'compact' | 'normal' | 'relaxed';

export interface Example {
  text: string;
  translation?: string;
  context?: string;
}

export interface LexicalRelation {
  term: string;
  nuance?: string;
  entryId?: string;
}

export interface Definition {
  id: string;
  text: string;
  examples: Example[];
  synonyms: LexicalRelation[];
  antonyms: LexicalRelation[];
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
  entryIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  key: 'app';
  interfaceLanguage: 'en-CA';
  defaultLanguage: LanguageCode;
  fontScale: number;
  writingDirection?: WritingDirection;
  contentFont?: ContentFont;
  lineSpacing?: LineSpacing;
  seeded: boolean;
  lastBackupAt?: string;
}

export interface BackupEnvelope {
  format: 'lexora-backup' | 'knowledge-backup';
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
