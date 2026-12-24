import type { AppSettings, Collection, Entry } from '../../domain/types';
import { DEFAULT_APP_SETTINGS } from '../../domain/defaults';
import type { LexoraStorageAdapter } from '../ports/storage-adapter';

function copy<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Last-resort session storage: usable, but intentionally non-persistent. */
export class MemoryAdapter implements LexoraStorageAdapter {
  readonly mode = 'memory' as const;
  private entries: Entry[] = [];
  private collections: Collection[] = [];
  private settings: AppSettings = { ...DEFAULT_APP_SETTINGS };

  async init(): Promise<void> {}
  async listEntries(): Promise<Entry[]> { return copy(this.entries); }

  async getEntry(id: string): Promise<Entry | undefined> {
    const entry = this.entries.find((item) => item.id === id);
    return entry ? copy(entry) : undefined;
  }

  async saveEntry(entry: Entry): Promise<void> {
    const index = this.entries.findIndex((item) => item.id === entry.id);
    if (index < 0) this.entries.push(copy(entry));
    else this.entries[index] = copy(entry);
  }

  async deleteEntry(id: string): Promise<void> {
    this.entries = this.entries.filter((entry) => entry.id !== id);
  }

  async listCollections(): Promise<Collection[]> { return copy(this.collections); }

  async saveCollection(collection: Collection): Promise<void> {
    const index = this.collections.findIndex((item) => item.id === collection.id);
    if (index < 0) this.collections.push(copy(collection));
    else this.collections[index] = copy(collection);
  }

  async getSettings(): Promise<AppSettings> { return copy(this.settings); }
  async saveSettings(settings: AppSettings): Promise<void> { this.settings = copy(settings); }

  async replaceAll(entries: Entry[], collections: Collection[], settings: AppSettings): Promise<void> {
    this.entries = copy(entries);
    this.collections = copy(collections);
    this.settings = copy(settings);
  }
}
