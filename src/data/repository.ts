import type { AppSettings, Collection, Entry } from '../domain/types';
import { DEFAULT_APP_SETTINGS } from '../domain/defaults';
import { sampleCollections, sampleEntries } from './sample-data';
import { IndexedDbAdapter } from './adapters/indexeddb-adapter';
import { LocalStorageAdapter } from './adapters/local-storage-adapter';
import type { KnowledgeStore } from './ports/knowledge-store';
import type { KnowledgeStorageAdapter } from './ports/storage-adapter';

/**
 * Coordinates application-level data rules and selects a browser adapter.
 * No UI code is allowed to depend on this class directly; use KnowledgeStore.
 */
export class KnowledgeRepository implements KnowledgeStore {
  private activeAdapter: KnowledgeStorageAdapter | null = null;

  constructor(
    private readonly primary: KnowledgeStorageAdapter = new IndexedDbAdapter(),
    private readonly fallback: KnowledgeStorageAdapter = new LocalStorageAdapter(),
  ) {}

  async init(): Promise<void> {
    try {
      await this.primary.init();
      this.activeAdapter = this.primary;
      await this.seedIfNeeded();
      return;
    } catch {
      this.activeAdapter = null;
    }

    await this.fallback.init();
    this.activeAdapter = this.fallback;
    await this.seedIfNeeded();
  }

  private adapter(): KnowledgeStorageAdapter {
    if (!this.activeAdapter) throw new Error('O armazenamento do KNOWLEDGE ainda não foi inicializado.');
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

  listEntries(): Promise<Entry[]> {
    return this.adapter().listEntries();
  }

  getEntry(id: string): Promise<Entry | undefined> {
    return this.adapter().getEntry(id);
  }

  saveEntry(entry: Entry): Promise<void> {
    return this.adapter().saveEntry(entry);
  }

  async deleteEntry(id: string): Promise<void> {
    await this.adapter().deleteEntry(id);
    const collections = await this.adapter().listCollections();
    for (const collection of collections) {
      const nextIds = collection.entryIds.filter((entryId) => entryId !== id);
      if (nextIds.length !== collection.entryIds.length) {
        await this.adapter().saveCollection({ ...collection, entryIds: nextIds });
      }
    }
  }

  listCollections(): Promise<Collection[]> {
    return this.adapter().listCollections();
  }

  saveCollection(collection: Collection): Promise<void> {
    return this.adapter().saveCollection(collection);
  }

  getSettings(): Promise<AppSettings> {
    return this.adapter().getSettings();
  }

  saveSettings(settings: AppSettings): Promise<void> {
    return this.adapter().saveSettings(settings);
  }

  replaceAll(entries: Entry[], collections: Collection[], settings: AppSettings): Promise<void> {
    return this.adapter().replaceAll(entries, collections, settings);
  }

  getStorageMode(): 'indexeddb' | 'localstorage' {
    return this.activeAdapter?.mode ?? 'indexeddb';
  }
}
