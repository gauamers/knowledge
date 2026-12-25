import type {
  AppSettings, AppView, BackupEnvelope, Collection, Definition, DictionaryFormat,
  Entry, EntryDraft, LexicalRelation, PartOfSpeech, RelationGroupKey,
} from '../../domain/types';
import { DEFAULT_APP_SETTINGS } from '../../domain/defaults';
import type { LibraryIntegrityReport } from '../../domain/library-integrity';
import { makeId } from '../../domain/validation';
import { splitLines } from '../../domain/format';

export type ToastKind = 'success' | 'error' | 'info';
export type SettingsSection = 'home' | 'appearance' | 'storage' | 'reading' | 'categories' | 'dictionary-reading' | 'integrity';

export interface RelationBrowserContext {
  entryId: string;
  meaningIndex: number;
  kind: RelationGroupKey;
  page: number;
}

export type AppModal =
  | { type: 'editor'; draft: EntryDraft; entryId?: string; collectionIds: string[]; requiredCollectionId?: string; format: DictionaryFormat; returnToLibrary: boolean; page: number; expandedRelationGroup?: RelationGroupKey }
  | { type: 'collection'; collectionId?: string; displayOpen?: boolean; draft: Pick<Collection, 'name' | 'description' | 'colour'> & { format: DictionaryFormat; display: NonNullable<Collection['display']> } }
  | ({ type: 'relation-browser' } & RelationBrowserContext)
  | { type: 'relation'; relation: LexicalRelation; sourceLanguage: string; browser?: RelationBrowserContext }
  | { type: 'delete'; entryId: string }
  | { type: 'delete-collection'; collectionId: string }
  | { type: 'reset-categories' }
  | { type: 'donations' }
  | { type: 'import'; payload: BackupEnvelope; filename: string }
  | null;

export interface AppState {
  view: AppView;
  entries: Entry[];
  collections: Collection[];
  settings: AppSettings;
  settingsSection: SettingsSection;
  integrityReport?: LibraryIntegrityReport;
  selectedId?: string;
  selectedCollectionId?: string;
  activeRelationGroup?: RelationGroupKey;
  search: string;
  partOfSpeech: PartOfSpeech | 'all';
  favouritesOnly: boolean;
  modal: AppModal;
  toast?: { message: string; kind: ToastKind };
  exerciseId?: string;
  exerciseRevealed: boolean;
}

export { DEFAULT_APP_SETTINGS as DEFAULT_SETTINGS };

export function createInitialState(): AppState {
  return {
    view: 'library',
    entries: [],
    collections: [],
    settings: { ...DEFAULT_APP_SETTINGS },
    settingsSection: 'home',
    search: '',
    partOfSpeech: 'all',
    favouritesOnly: false,
    modal: null,
    exerciseRevealed: false,
  };
}

export function createBlankDefinition(): Definition {
  return {
    id: makeId('meaning'),
    text: '',
    examples: [],
    synonyms: [],
    antonyms: [],
    phrasalVerbs: [],
    expressions: [],
    collocations: [],
    wordFamily: [],
  };
}

export function createBlankDraft(settings: AppSettings): EntryDraft {
  return {
    term: '',
    pronunciation: '',
    language: 'en-CA',
    partOfSpeech: settings.partOfSpeechOptions.some((option) => option.id === 'unspecified')
      ? 'unspecified' : settings.partOfSpeechOptions[0]?.id ?? 'other',
    level: '',
    definitions: [createBlankDefinition()],
    inflections: [],
    collocations: [],
    phrases: [],
    wordFamily: [],
    register: '',
    notes: '',
    tags: [],
  };
}

export function parseExamples(value: string): Definition['examples'] {
  return splitLines(value).map((line) => {
    const [text, ...translation] = line.split('|');
    return { text: text.trim(), translation: translation.join('|').trim() || undefined };
  }).filter((example) => example.text);
}
