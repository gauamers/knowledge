import type { AppSettings, Collection, Entry } from '../domain/types';
import { DEFAULT_APP_SETTINGS, DEFAULT_DICTIONARY_DISPLAY, normaliseDictionaryDisplay, normaliseInterfaceLanguage, normaliseInterfaceTextScale, normalisePartOfSpeechOptions, normaliseSmallTextFont } from '../domain/defaults';

export const LOCAL_LIBRARY_KEY = 'personal-dictionary.library.v2';
const LEGACY_LOCAL_LIBRARY_KEY = 'lexora.library.v2';

export interface LocalLibraryState {
  version: 2;
  entries: Entry[];
  collections: Collection[];
  settings: AppSettings;
}

export function createEmptyLocalLibrary(): LocalLibraryState {
  return {
    version: 2,
    entries: [],
    collections: [],
    settings: { ...DEFAULT_APP_SETTINGS, seeded: true },
  };
}

export function readLocalLibrary(): LocalLibraryState {
  const raw = localStorage.getItem(LOCAL_LIBRARY_KEY) ?? localStorage.getItem(LEGACY_LOCAL_LIBRARY_KEY);
  if (!raw) return createEmptyLocalLibrary();

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('The local dictionary file cannot be read. The data has been preserved for diagnostics.');
  }

  if (
    typeof parsed !== 'object' || parsed === null ||
    !('version' in parsed) || parsed.version !== 2 ||
    !('entries' in parsed) || !Array.isArray(parsed.entries) ||
    !('collections' in parsed) || !Array.isArray(parsed.collections) ||
    !('settings' in parsed) || typeof parsed.settings !== 'object' || parsed.settings === null
  ) {
    throw new Error('The local library structure does not match the current Personal Dictionary format.');
  }

  const state = parsed as LocalLibraryState;
  const savedSettings = { ...state.settings } as AppSettings & { defaultLanguage?: string; writingDirection?: string };
  delete savedSettings.defaultLanguage;
  delete savedSettings.writingDirection;
  return {
    ...state,
    collections: state.collections.map((collection) => ({
      ...collection,
      format: collection.format === 'monograph' ? 'monograph' : 'compendium',
      display: normaliseDictionaryDisplay(collection.display ?? DEFAULT_DICTIONARY_DISPLAY),
    })),
    settings: {
      ...DEFAULT_APP_SETTINGS,
      ...savedSettings,
      fontScale: normaliseInterfaceTextScale(savedSettings.fontScale),
      smallTextFont: normaliseSmallTextFont(savedSettings.smallTextFont),
      interfaceLanguage: normaliseInterfaceLanguage(savedSettings.interfaceLanguage),
      partOfSpeechOptions: normalisePartOfSpeechOptions((state.settings as AppSettings & { partOfSpeechOptions?: unknown }).partOfSpeechOptions),
    },
  };
}

export function writeLocalLibrary(state: LocalLibraryState): void {
  try {
    localStorage.setItem(LOCAL_LIBRARY_KEY, JSON.stringify({
      ...state,
      collections: state.collections.map((collection) => ({
        ...collection,
        format: collection.format === 'monograph' ? 'monograph' : 'compendium',
      })),
      settings: {
        ...state.settings,
        interfaceLanguage: normaliseInterfaceLanguage(state.settings.interfaceLanguage),
        partOfSpeechOptions: normalisePartOfSpeechOptions(state.settings.partOfSpeechOptions),
      },
    }));
  } catch {
    throw new Error('Your browser could not save the local library. Check available storage and site permissions.');
  }
}

/** Moves an existing library only after it has been read and saved successfully. */
export function migrateLocalLibrary(): LocalLibraryState {
  const hasCurrent = localStorage.getItem(LOCAL_LIBRARY_KEY) !== null;
  const hasLegacy = localStorage.getItem(LEGACY_LOCAL_LIBRARY_KEY) !== null;
  const state = readLocalLibrary();
  if (!hasCurrent) writeLocalLibrary(state);
  if (hasLegacy) localStorage.removeItem(LEGACY_LOCAL_LIBRARY_KEY);
  return state;
}
