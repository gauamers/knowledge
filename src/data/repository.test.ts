import { describe, expect, it } from 'vitest';
import type { LexoraStorageAdapter } from './ports/storage-adapter';
import { LexoraRepository } from './repository';
import { MemoryAdapter } from './adapters/memory-adapter';

function unavailable(mode: 'indexeddb' | 'localstorage'): LexoraStorageAdapter {
  const fail = async (): Promise<never> => { throw new Error('Storage unavailable'); };
  return {
    mode,
    init: fail,
    listEntries: fail,
    getEntry: fail,
    saveEntry: fail,
    deleteEntry: fail,
    listCollections: fail,
    saveCollection: fail,
    getSettings: fail,
    saveSettings: fail,
    replaceAll: fail,
  };
}

describe('LexoraRepository startup recovery', () => {
  it('falls back to session memory and seeds the starter library when browser storage is unavailable', async () => {
    const repository = new LexoraRepository(
      unavailable('indexeddb'),
      unavailable('localstorage'),
      new MemoryAdapter(),
    );

    await repository.init();

    expect(repository.getStorageMode()).toBe('memory');
    expect(await repository.listEntries()).not.toHaveLength(0);
    expect(await repository.listCollections()).not.toHaveLength(0);
    expect((await repository.getSettings()).seeded).toBe(true);
  });

  it('retains user data in the memory adapter during the current session', async () => {
    const adapter = new MemoryAdapter();
    await adapter.init();
    const { sampleEntries } = await import('./sample-data');
    const entry = sampleEntries[0];
    await adapter.saveEntry(entry);

    const firstRead = await adapter.getEntry(entry.id);
    expect(firstRead?.term).toBe(entry.term);

    firstRead!.term = 'changed outside the adapter';
    expect((await adapter.getEntry(entry.id))?.term).toBe(entry.term);
  });
});
