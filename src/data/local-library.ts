import type { AppSettings, Collection, Entry } from '../domain/types';
import { DEFAULT_APP_SETTINGS } from '../domain/defaults';

export const LOCAL_LIBRARY_KEY = 'lexora.library.v2';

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
  const raw = localStorage.getItem(LOCAL_LIBRARY_KEY);
  if (!raw) return createEmptyLocalLibrary();

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('O arquivo local da Lexora está ilegível. A base foi preservada para diagnóstico.');
  }

  if (
    typeof parsed !== 'object' || parsed === null ||
    !('version' in parsed) || parsed.version !== 2 ||
    !('entries' in parsed) || !Array.isArray(parsed.entries) ||
    !('collections' in parsed) || !Array.isArray(parsed.collections) ||
    !('settings' in parsed) || typeof parsed.settings !== 'object' || parsed.settings === null
  ) {
    throw new Error('A estrutura da biblioteca local não corresponde ao formato actual da Lexora.');
  }

  const state = parsed as LocalLibraryState;
  return {
    ...state,
    settings: { ...DEFAULT_APP_SETTINGS, ...state.settings },
  };
}

export function writeLocalLibrary(state: LocalLibraryState): void {
  try {
    localStorage.setItem(LOCAL_LIBRARY_KEY, JSON.stringify(state));
  } catch {
    throw new Error('O navegador recusou gravar a biblioteca local. Verifica o espaço disponível e as permissões do site.');
  }
}
