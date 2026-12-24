import type { AppSettings, Collection, Entry } from '../domain/types';
import { DEFAULT_APP_SETTINGS } from '../domain/defaults';
import { sampleCollections, sampleEntries } from './sample-data';
import { IndexedDbAdapter } from './adapters/indexeddb-adapter';
import { LocalStorageAdapter } from './adapters/local-storage-adapter';
import { MemoryAdapter } from './adapters/memory-adapter';
import type { LexoraStore } from './ports/lexora-store';
import type { LexoraStorageAdapter } from './ports/storage-adapter';

/** Selects a durable adapter first and uses volatile storage only as a last resort. */
export class LexoraRepository implements LexoraStore {
  private activeAdapter: LexoraStorageAdapter | null = null;

  constructor(
    private readonly primary: LexoraStorageAdapter = new IndexedDbAdapter(),
    private readonly fallback: LexoraStorageAdapter = new LocalStorageAdapter(),
    private readonly volatile: LexoraStorageAdapter = new MemoryAdapter(),
  ) {}

  async init(): Promise<void> {
    const candidates = [this.primary, this.fallback, this.volatile];
    let lastError: unknown;
    for (const candidate of candidates) {
      try {
        await candidate.init();
        this.activeAdapter = candidate;
        await this.seedIfNeeded();
        return;
      } catch (error) {
        lastError = error;
        this.activeAdapter = null;
      }
    }
    throw lastError instanceof Error ? lastError : new Error('Não foi possível iniciar o armazenamento da Lexora.');
  }

  private adapter(): LexoraStorageAdapter {
    if (!this.activeAdapter) throw new Error('O armazenamento da Lexora ainda não foi inicializado.');
    return this.activeAdapter;
  }

  private async seedIfNeeded(): Promise<void> {
    const settings = await this.adapter().getSettings();
    if (settings.seeded) return;
    const entries = await this.adapter().listEntries();
    if (entries.length === 0) {
      for (const entry of sampleEntries) await this.adapter().saveEntry(entry);
      for (const collection of sampleCollections) await this.adapter().saveCollection(collection);
    }
    await this.adapter().saveSettings({ ...DEFAULT_APP_SETTINGS, ...settings, seeded: true });
  }

  listEntries(): Promise<Entry[]> { return this.adapter().listEntries(); }
  getEntry(id: string): Promise<Entry | undefined> { return this.adapter().getEntry(id); }
  saveEntry(entry: Entry): Promise<void> { return this.adapter().saveEntry(entry); }

  async deleteEntry(id: string): Promise<void> {
    await this.adapter().deleteEntry(id);
    const collections = await this.adapter().listCollections();
    for (const collection of collections) {
      const entryIds = collection.entryIds.filter((entryId) => entryId !== id);
      if (entryIds.length !== collection.entryIds.length) {
        await this.adapter().saveCollection({ ...collection, entryIds });
      }
    }
  }

  listCollections(): Promise<Collection[]> { return this.adapter().listCollections(); }
  saveCollection(collection: Collection): Promise<void> { return this.adapter().saveCollection(collection); }
  getSettings(): Promise<AppSettings> { return this.adapter().getSettings(); }
  saveSettings(settings: AppSettings): Promise<void> { return this.adapter().saveSettings(settings); }
  replaceAll(entries: Entry[], collections: Collection[], settings: AppSettings): Promise<void> {
    return this.adapter().replaceAll(entries, collections, settings);
  }

  getStorageMode(): 'indexeddb' | 'localstorage' | 'memory' {
    return this.activeAdapter?.mode ?? 'memory';
  }
}
