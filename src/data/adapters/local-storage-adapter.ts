import type { AppSettings, Collection, Entry } from '../../domain/types';
import { DEFAULT_APP_SETTINGS } from '../../domain/defaults';
import type { LexoraStorageAdapter } from '../ports/storage-adapter';

/**
 * These legacy keys are retained intentionally. Renaming them would make existing
 * browser-local dictionaries appear to vanish after the Lexora rebrand.
 */
const KEYS = {
  entries: 'knowledge.entries.v1',
  collections: 'knowledge.collections.v1',
  settings: 'knowledge.settings.v1',
} as const;

function readValue<T>(key: string, initial: T): T {
  const stored = localStorage.getItem(key);
  if (!stored) return initial;
  try {
    return JSON.parse(stored) as T;
  } catch {
    throw new Error('Os dados locais estão corrompidos. Não foram substituídos automaticamente.');
  }
}

function writeValue(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error('O armazenamento local está cheio ou indisponível. Exporte uma cópia de segurança e liberte espaço.');
  }
}

export class LocalStorageAdapter implements LexoraStorageAdapter {
  readonly mode = 'localstorage' as const;

  async init(): Promise<void> {
    if (typeof localStorage === 'undefined') throw new Error('localStorage não está disponível neste navegador.');
    localStorage.getItem('__lexora_storage_probe__');
  }

  listEntries(): Promise<Entry[]> { return Promise.resolve(readValue<Entry[]>(KEYS.entries, [])); }

  async getEntry(id: string): Promise<Entry | undefined> {
    return (await this.listEntries()).find((entry) => entry.id === id);
  }

  async saveEntry(entry: Entry): Promise<void> {
    const entries = await this.listEntries();
    const index = entries.findIndex((item) => item.id === entry.id);
    if (index >= 0) entries[index] = entry;
    else entries.push(entry);
    writeValue(KEYS.entries, entries);
  }

  async deleteEntry(id: string): Promise<void> {
    writeValue(KEYS.entries, (await this.listEntries()).filter((entry) => entry.id !== id));
  }

  listCollections(): Promise<Collection[]> {
    return Promise.resolve(readValue<Collection[]>(KEYS.collections, []));
  }

  async saveCollection(collection: Collection): Promise<void> {
    const collections = await this.listCollections();
    const index = collections.findIndex((item) => item.id === collection.id);
    if (index >= 0) collections[index] = collection;
    else collections.push(collection);
    writeValue(KEYS.collections, collections);
  }

  getSettings(): Promise<AppSettings> {
    return Promise.resolve(readValue<AppSettings>(KEYS.settings, { ...DEFAULT_APP_SETTINGS }));
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    writeValue(KEYS.settings, settings);
  }

  async replaceAll(entries: Entry[], collections: Collection[], settings: AppSettings): Promise<void> {
    writeValue(KEYS.entries, entries);
    writeValue(KEYS.collections, collections);
    writeValue(KEYS.settings, settings);
  }
}
