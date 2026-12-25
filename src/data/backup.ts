import type { AppSettings, BackupEnvelope, Collection, Entry } from '../domain/types';
import { validateEntry } from '../domain/validation';
import { DEFAULT_APP_SETTINGS, DEFAULT_DICTIONARY_DISPLAY, normaliseDictionaryDisplay, normalisePartOfSpeechOptions } from '../domain/defaults';

const MAX_BACKUP_BYTES = 10 * 1024 * 1024;

export function createBackup(entries: Entry[], collections: Collection[], settings: AppSettings): BackupEnvelope {
  return {
    format: 'lexora-backup',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    entries,
    collections: collections.map((collection) => ({
      ...collection,
      format: collection.format === 'monograph' ? 'monograph' : 'compendium',
      display: normaliseDictionaryDisplay(collection.display ?? DEFAULT_DICTIONARY_DISPLAY),
    })),
    settings,
  };
}

export function downloadBackup(payload: BackupEnvelope): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'lexora-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function parseBackup(file: File): Promise<BackupEnvelope> {
  if (file.size > MAX_BACKUP_BYTES) throw new Error('The file exceeds the 10 MB limit.');
  if (!file.name.toLowerCase().endsWith('.json')) throw new Error('Choose a JSON backup file.');
  const raw: unknown = JSON.parse(await file.text());
  if (!raw || typeof raw !== 'object') throw new Error('The file contents are invalid.');
  const payload = raw as Partial<BackupEnvelope>;
  if ((payload.format !== 'lexora-backup' && payload.format !== 'knowledge-backup') || payload.schemaVersion !== 1) {
    throw new Error('This file is not a compatible Lexora backup.');
  }
  if (!Array.isArray(payload.entries) || !Array.isArray(payload.collections) || !payload.settings) {
    throw new Error('The backup is incomplete.');
  }
  if (!payload.entries.every(validateEntry)) throw new Error('One or more entries have an invalid structure.');
  const ids = new Set<string>();
  for (const entry of payload.entries) {
    if (ids.has(entry.id)) throw new Error('The backup contains duplicate entry identifiers.');
    ids.add(entry.id);
  }
  const collections = payload.collections.filter((collection): collection is Collection =>
    Boolean(collection && typeof collection.id === 'string' && typeof collection.name === 'string' && Array.isArray(collection.entryIds)),
  ).map((collection): Collection => ({
    ...collection,
    format: collection.format === 'monograph' ? 'monograph' : 'compendium',
    display: normaliseDictionaryDisplay(collection.display ?? DEFAULT_DICTIONARY_DISPLAY),
  }));
  const legacySettings = payload.settings as AppSettings & { defaultLanguage?: string; writingDirection?: string; partOfSpeechOptions?: unknown };
  const settings = {
    ...DEFAULT_APP_SETTINGS,
    ...legacySettings,
    interfaceLanguage: 'en-CA' as const,
    partOfSpeechOptions: normalisePartOfSpeechOptions(legacySettings.partOfSpeechOptions),
  } as AppSettings;
  delete (settings as AppSettings & { defaultLanguage?: string; writingDirection?: string }).defaultLanguage;
  delete (settings as AppSettings & { defaultLanguage?: string; writingDirection?: string }).writingDirection;
  if (settings.key !== 'app' || !Number.isFinite(settings.fontScale)) {
    throw new Error('The saved preferences are invalid.');
  }
  return {
    format: 'lexora-backup',
    schemaVersion: 1,
    exportedAt: typeof payload.exportedAt === 'string' ? payload.exportedAt : new Date().toISOString(),
    entries: payload.entries,
    collections,
    settings,
  };
}
