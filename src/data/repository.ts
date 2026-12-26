import type { AppSettings, Collection, Entry } from '../domain/types';
import type { DictionaryStore } from './ports/dictionary-store';
import type { DictionaryStorageAdapter } from './ports/storage-adapter';
import { LocalStorageAdapter } from './adapters/local-storage-adapter';

/**
 * Coordinates library operations while depending on one storage contract.
 * The local adapter owns the complete persisted state; there are no hidden
 * fallbacks, sample-data seeds, or competing storage engines.
 */
export class DictionaryRepository implements DictionaryStore {
  constructor(private readonly storage: DictionaryStorageAdapter = new LocalStorageAdapter()) {}

  init(): Promise<void> { return this.storage.init(); }

  listEntries(): Promise<Entry[]> { return this.storage.listEntries(); }
  getEntry(id: string): Promise<Entry | undefined> { return this.storage.getEntry(id); }
  saveEntry(entry: Entry): Promise<void> { return this.storage.saveEntry(entry); }

  async deleteEntry(id: string): Promise<void> {
    const [entries, collections, settings] = await Promise.all([
      this.storage.listEntries(),
      this.storage.listCollections(),
      this.storage.getSettings(),
    ]);
    const nextEntries = entries.filter((entry) => entry.id !== id);
    const nextCollections = collections.map((collection) => ({
      ...collection,
      entryIds: collection.entryIds.filter((entryId) => entryId !== id),
    }));
    const changed = nextEntries.length !== entries.length ||
      nextCollections.some((collection, index) => collection.entryIds.length !== collections[index].entryIds.length);
    if (changed) await this.storage.replaceAll(nextEntries, nextCollections, settings);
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
