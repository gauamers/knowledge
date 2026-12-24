import type { AppSettings, Collection, Entry } from '../../domain/types';

/**
 * Low-level persistence adapter contract.
 * Adapters know their storage engine; the repository coordinates application data.
 */
export interface KnowledgeStorageAdapter {
  readonly mode: 'indexeddb' | 'localstorage';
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
}
