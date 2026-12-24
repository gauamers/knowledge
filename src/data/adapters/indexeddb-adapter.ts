import type { AppSettings, Collection, Entry } from '../../domain/types';
import { DEFAULT_APP_SETTINGS } from '../../domain/defaults';
import { openDatabase, readAll, readOne, removeOne, replaceStores, writeOne } from '../database';
import type { KnowledgeStorageAdapter } from '../ports/storage-adapter';

export class IndexedDbAdapter implements KnowledgeStorageAdapter {
  readonly mode = 'indexeddb' as const;
  private database: IDBDatabase | null = null;

  async init(): Promise<void> {
    this.database = await openDatabase();
  }

  private requireDatabase(): IDBDatabase {
    if (!this.database) throw new Error('A base de dados local ainda não foi inicializada.');
    return this.database;
  }

  listEntries(): Promise<Entry[]> {
    return readAll<Entry>(this.requireDatabase(), 'entries');
  }

  getEntry(id: string): Promise<Entry | undefined> {
    return readOne<Entry>(this.requireDatabase(), 'entries', id);
  }

  saveEntry(entry: Entry): Promise<void> {
    return writeOne(this.requireDatabase(), 'entries', entry);
  }

  deleteEntry(id: string): Promise<void> {
    return removeOne(this.requireDatabase(), 'entries', id);
  }

  listCollections(): Promise<Collection[]> {
    return readAll<Collection>(this.requireDatabase(), 'collections');
  }

  saveCollection(collection: Collection): Promise<void> {
    return writeOne(this.requireDatabase(), 'collections', collection);
  }

  async getSettings(): Promise<AppSettings> {
    return (await readOne<AppSettings>(this.requireDatabase(), 'settings', 'app')) ?? { ...DEFAULT_APP_SETTINGS };
  }

  saveSettings(settings: AppSettings): Promise<void> {
    return writeOne(this.requireDatabase(), 'settings', settings);
  }

  replaceAll(entries: Entry[], collections: Collection[], settings: AppSettings): Promise<void> {
    return replaceStores(this.requireDatabase(), entries, collections, settings);
  }
}
