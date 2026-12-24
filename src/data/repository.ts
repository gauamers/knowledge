import type { AppSettings, Collection, Entry } from '../domain/types';
import { sampleCollections, sampleEntries } from './sample-data';
import { openDatabase, readAll, readOne, removeOne, replaceStores, writeOne } from './database';

const FALLBACK_KEYS = {
  entries: 'knowledge.entries.v1',
  collections: 'knowledge.collections.v1',
  settings: 'knowledge.settings.v1',
};

const DEFAULT_SETTINGS: AppSettings = {
  key: 'app',
  interfaceLanguage: 'pt-BR',
  defaultLanguage: 'en-CA',
  fontScale: 1,
  seeded: false,
};

function readFallback<T>(key: string, initial: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) as T : initial;
  } catch {
    return initial;
  }
}

function writeFallback(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error('O armazenamento local está cheio ou indisponível. Exporte uma cópia de segurança e liberte espaço.');
  }
}

export class KnowledgeRepository {
  private database: IDBDatabase | null = null;
  private fallback = false;

  async init(): Promise<void> {
    try {
      this.database = await openDatabase();
      await this.seedIfNeeded();
    } catch {
      this.fallback = true;
      this.seedFallbackIfNeeded();
    }
  }

  private async seedIfNeeded(): Promise<void> {
    if (!this.database) return;
    const settings = await readOne<AppSettings>(this.database, 'settings', 'app');
    if (settings?.seeded) return;
    const entries = await readAll<Entry>(this.database, 'entries');
    if (entries.length === 0) {
      for (const entry of sampleEntries) await writeOne(this.database, 'entries', entry);
      for (const collection of sampleCollections) await writeOne(this.database, 'collections', collection);
    }
    await writeOne(this.database, 'settings', { ...DEFAULT_SETTINGS, ...settings, seeded: true });
  }

  private seedFallbackIfNeeded(): void {
    const settings = readFallback<AppSettings>(FALLBACK_KEYS.settings, DEFAULT_SETTINGS);
    if (settings.seeded) return;
    if (readFallback<Entry[]>(FALLBACK_KEYS.entries, []).length === 0) {
      writeFallback(FALLBACK_KEYS.entries, sampleEntries);
      writeFallback(FALLBACK_KEYS.collections, sampleCollections);
    }
    writeFallback(FALLBACK_KEYS.settings, { ...DEFAULT_SETTINGS, ...settings, seeded: true });
  }

  async listEntries(): Promise<Entry[]> {
    if (this.database && !this.fallback) return readAll<Entry>(this.database, 'entries');
    return readFallback<Entry[]>(FALLBACK_KEYS.entries, []);
  }

  async getEntry(id: string): Promise<Entry | undefined> {
    if (this.database && !this.fallback) return readOne<Entry>(this.database, 'entries', id);
    return (await this.listEntries()).find((entry) => entry.id === id);
  }

  async saveEntry(entry: Entry): Promise<void> {
    if (this.database && !this.fallback) {
      await writeOne(this.database, 'entries', entry);
      return;
    }
    const entries = await this.listEntries();
    const index = entries.findIndex((item) => item.id === entry.id);
    if (index >= 0) entries[index] = entry;
    else entries.push(entry);
    writeFallback(FALLBACK_KEYS.entries, entries);
  }

  async deleteEntry(id: string): Promise<void> {
    if (this.database && !this.fallback) {
      await removeOne(this.database, 'entries', id);
    } else {
      writeFallback(FALLBACK_KEYS.entries, (await this.listEntries()).filter((item) => item.id !== id));
    }
    const collections = await this.listCollections();
    for (const collection of collections) {
      collection.entryIds = collection.entryIds.filter((entryId) => entryId !== id);
      await this.saveCollection(collection);
    }
  }

  async listCollections(): Promise<Collection[]> {
    if (this.database && !this.fallback) return readAll<Collection>(this.database, 'collections');
    return readFallback<Collection[]>(FALLBACK_KEYS.collections, []);
  }

  async saveCollection(collection: Collection): Promise<void> {
    if (this.database && !this.fallback) {
      await writeOne(this.database, 'collections', collection);
      return;
    }
    const collections = await this.listCollections();
    const index = collections.findIndex((item) => item.id === collection.id);
    if (index >= 0) collections[index] = collection;
    else collections.push(collection);
    writeFallback(FALLBACK_KEYS.collections, collections);
  }

  async getSettings(): Promise<AppSettings> {
    if (this.database && !this.fallback) {
      return (await readOne<AppSettings>(this.database, 'settings', 'app')) ?? DEFAULT_SETTINGS;
    }
    return readFallback<AppSettings>(FALLBACK_KEYS.settings, DEFAULT_SETTINGS);
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    if (this.database && !this.fallback) {
      await writeOne(this.database, 'settings', settings);
      return;
    }
    writeFallback(FALLBACK_KEYS.settings, settings);
  }

  async replaceAll(entries: Entry[], collections: Collection[], settings: AppSettings): Promise<void> {
    if (this.database && !this.fallback) {
      await replaceStores(this.database, entries, collections, settings);
      return;
    }
    writeFallback(FALLBACK_KEYS.entries, entries);
    writeFallback(FALLBACK_KEYS.collections, collections);
    writeFallback(FALLBACK_KEYS.settings, settings);
  }

  getStorageMode(): 'indexeddb' | 'localstorage' {
    return this.fallback ? 'localstorage' : 'indexeddb';
  }
}
