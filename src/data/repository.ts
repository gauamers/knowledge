import type { AppSettings, Collection, Entry } from '../domain/types';
import type { LexoraStore } from './ports/lexora-store';
import type { LexoraStorageAdapter } from './ports/storage-adapter';
import { LocalStorageAdapter } from './adapters/local-storage-adapter';

/**
 * Coordinates library operations while depending on one storage contract.
 * The local adapter owns the complete persisted state; there are no hidden
 * fallbacks, sample-data seeds, or competing storage engines.
 */
export class LexoraRepository implements LexoraStore {
  constructor(private readonly storage: LexoraStorageAdapter = new LocalStorageAdapter()) {}

  init(): Promise<void> { return this.storage.init(); }

  listEntries(): Promise<Entry[]> { return this.storage.listEntries(); }
  getEntry(id: string): Promise<Entry | undefined> { return this.storage.getEntry(id); }
  saveEntry(entry: Entry): Promise<void> { return this.storage.saveEntry(entry); }

  async deleteEntry(id: string): Promise<void> {
    await this.storage.deleteEntry(id);
    const collections = await this.storage.listCollections();
    for (const collection of collections) {
      const entryIds = collection.entryIds.filter((entryId) => entryId !== id);
      if (entryIds.length !== collection.entryIds.length) {
        await this.storage.saveCollection({ ...collection, entryIds });
      }
    }
  }

  listCollections(): Promise<Collection[]> { return this.storage.listCollections(); }
  saveCollection(collection: Collection): Promise<void> { return this.storage.saveCollection(collection); }
  getSettings(): Promise<AppSettings> { return this.storage.getSettings(); }
  saveSettings(settings: AppSettings): Promise<void> { return this.storage.saveSettings(settings); }
  replaceAll(entries: Entry[], collections: Collection[], settings: AppSettings): Promise<void> {
    return this.storage.replaceAll(entries, collections, settings);
  }

  getStorageMode(): 'localstorage' { return this.storage.mode; }
}
