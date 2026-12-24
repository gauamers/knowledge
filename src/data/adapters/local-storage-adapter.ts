import type { AppSettings, Collection, Entry } from '../../domain/types';
import type { LexoraStorageAdapter } from '../ports/storage-adapter';
import { createEmptyLocalLibrary, readLocalLibrary, writeLocalLibrary } from '../local-library';

export class LocalStorageAdapter implements LexoraStorageAdapter {
  readonly mode = 'localstorage' as const;

  async init(): Promise<void> {
    if (typeof localStorage === 'undefined') {
      throw new Error('O armazenamento local não está disponível neste navegador.');
    }
    const probe = '__lexora_storage_probe__';
    localStorage.setItem(probe, 'ok');
    localStorage.removeItem(probe);
    const state = readLocalLibrary();
    if (!localStorage.getItem('lexora.library.v2')) writeLocalLibrary(state);
  }

  async listEntries(): Promise<Entry[]> { return readLocalLibrary().entries; }
  async getEntry(id: string): Promise<Entry | undefined> { return readLocalLibrary().entries.find((entry) => entry.id === id); }

  async saveEntry(entry: Entry): Promise<void> {
    const state = readLocalLibrary();
    const index = state.entries.findIndex((item) => item.id === entry.id);
    if (index < 0) state.entries.push(entry);
    else state.entries[index] = entry;
    writeLocalLibrary(state);
  }

  async deleteEntry(id: string): Promise<void> {
    const state = readLocalLibrary();
    state.entries = state.entries.filter((entry) => entry.id !== id);
    writeLocalLibrary(state);
  }

  async listCollections(): Promise<Collection[]> { return readLocalLibrary().collections; }

  async saveCollection(collection: Collection): Promise<void> {
    const state = readLocalLibrary();
    const index = state.collections.findIndex((item) => item.id === collection.id);
    if (index < 0) state.collections.push(collection);
    else state.collections[index] = collection;
    writeLocalLibrary(state);
  }

  async getSettings(): Promise<AppSettings> { return readLocalLibrary().settings; }

  async saveSettings(settings: AppSettings): Promise<void> {
    const state = readLocalLibrary();
    state.settings = settings;
    writeLocalLibrary(state);
  }

  async replaceAll(entries: Entry[], collections: Collection[], settings: AppSettings): Promise<void> {
    writeLocalLibrary({ version: 2, entries, collections, settings });
  }
}
