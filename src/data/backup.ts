import type { AppSettings, BackupEnvelope, Collection, Entry } from '../domain/types';
import { validateEntry } from '../domain/validation';
import { DEFAULT_APP_SETTINGS, DEFAULT_DICTIONARY_DISPLAY, normaliseDictionaryDisplay, normaliseInterfaceLanguage, normaliseInterfaceTextScale, normalisePartOfSpeechOptions, normaliseSmallTextFont } from '../domain/defaults';

const MAX_BACKUP_BYTES = 10 * 1024 * 1024;
const COLLECTION_COLOURS = ['rose', 'gold', 'sage', 'blue'];

export function createBackup(entries: Entry[], collections: Collection[], settings: AppSettings): BackupEnvelope {
  return {
    format: 'personal-dictionary-backup',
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
  anchor.download = 'personal-dictionary-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function parseBackup(file: File): Promise<BackupEnvelope> {
  if (file.size > MAX_BACKUP_BYTES) throw new Error('The file exceeds the 10 MB limit.');
  if (!file.name.toLowerCase().endsWith('.json')) throw new Error('Choose a JSON backup file.');
  const raw: unknown = JSON.parse(await file.text());
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('The file contents are invalid.');
  const payload = raw as Partial<BackupEnvelope>;
  if ((payload.format !== 'personal-dictionary-backup' && payload.format !== 'lexora-backup' && payload.format !== 'knowledge-backup') || payload.schemaVersion !== 1) {
    throw new Error('This file is not a compatible Personal Dictionary backup.');
  }
  if (!Array.isArray(payload.entries) || !Array.isArray(payload.collections) ||
    !payload.settings || typeof payload.settings !== 'object' || Array.isArray(payload.settings)) {
    throw new Error('The backup is incomplete.');
  }
  if (!payload.entries.every(validateEntry)) throw new Error('One or more entries have an invalid structure.');

  const entryIds = new Set<string>();
  for (const entry of payload.entries) {
    if (!entry.id.trim()) throw new Error('One or more entries have an empty identifier.');
    if (entryIds.has(entry.id)) throw new Error('The backup contains duplicate entry identifiers.');
    entryIds.add(entry.id);
  }

  const collectionIds = new Set<string>();
  const collections = payload.collections.map((value): Collection => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('One or more dictionaries have an invalid structure.');
    }
    const candidate = value as Partial<Collection>;
    if (typeof candidate.id !== 'string' || !candidate.id.trim() ||
      typeof candidate.name !== 'string' || !candidate.name.trim() ||
      !Array.isArray(candidate.entryIds)) {
      throw new Error('One or more dictionaries are missing a name, identifier, or word list.');
    }
    if (collectionIds.has(candidate.id)) {
      throw new Error('The backup contains duplicate dictionary identifiers.');
    }
    collectionIds.add(candidate.id);

    const memberships = candidate.entryIds;
    if (!memberships.every((id): id is string => typeof id === 'string' && Boolean(id.trim()))) {
      throw new Error('A dictionary contains an invalid word reference.');
    }
    if (new Set(memberships).size !== memberships.length) {
      throw new Error('A dictionary contains duplicate word references.');
    }
    if (memberships.some((id) => !entryIds.has(id))) {
      throw new Error('A dictionary refers to a word that is missing from the backup.');
    }

    const now = new Date().toISOString();
    return {
      ...candidate,
      id: candidate.id,
      name: candidate.name,
      description: typeof candidate.description === 'string' ? candidate.description : '',
      colour: typeof candidate.colour === 'string' && COLLECTION_COLOURS.includes(candidate.colour)
        ? candidate.colour : 'blue',
      createdAt: typeof candidate.createdAt === 'string' ? candidate.createdAt : now,
      updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : now,
      entryIds: [...memberships],
      format: candidate.format === 'monograph' ? 'monograph' : 'compendium',
      display: normaliseDictionaryDisplay(candidate.display ?? DEFAULT_DICTIONARY_DISPLAY),
    };
  });

  const legacySettings = payload.settings as AppSettings & { defaultLanguage?: string; writingDirection?: string; partOfSpeechOptions?: unknown };
  const settings = {
    ...DEFAULT_APP_SETTINGS,
    ...legacySettings,
    fontScale: normaliseInterfaceTextScale(legacySettings.fontScale),
    smallTextFont: normaliseSmallTextFont(legacySettings.smallTextFont),
    interfaceLanguage: normaliseInterfaceLanguage(legacySettings.interfaceLanguage),
    partOfSpeechOptions: normalisePartOfSpeechOptions(legacySettings.partOfSpeechOptions),
  } as AppSettings;
  delete (settings as AppSettings & { defaultLanguage?: string; writingDirection?: string }).defaultLanguage;
  delete (settings as AppSettings & { defaultLanguage?: string; writingDirection?: string }).writingDirection;
  if (settings.key !== 'app' || !Number.isFinite(settings.fontScale)) {
    throw new Error('The saved preferences are invalid.');
  }
  return {
    format: 'personal-dictionary-backup',
    schemaVersion: 1,
    exportedAt: typeof payload.exportedAt === 'string' ? payload.exportedAt : new Date().toISOString(),
    entries: payload.entries,
    collections,
    settings,
  };
}
