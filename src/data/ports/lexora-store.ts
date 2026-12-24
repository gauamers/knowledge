import type { AppSettings, Collection, Entry } from '../../domain/types';

/** Application-facing contract; pages and controllers never depend on a storage engine. */
export interface LexoraStore {
  init(): Promise<void>;
  listEntries(): Promise<Entry[]>;
  getEntry(id: string): Promise<Entry | undefined>;
  saveEntry(entry: Entry): Promise<void>;
  deleteEntry(id: string): Promise<void>;
  listCollections(): Promise<Collection[]>;
  saveCollection(collection: Collection): Promise<void>;
  getSettings(): Promise<AppSettings>;
  saveSettings(settings: AppSettings): Promise<void>;
  replaceAll(entries: Entry[], collections: Collection[], settings: AppSettings): Promise<void>;
  getStorageMode(): 'indexeddb' | 'localstorage' | 'memory';
}
