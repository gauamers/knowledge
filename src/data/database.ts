// Legacy namespace preserved so existing browser dictionaries remain available after the rebrand.
const DATABASE_NAME = 'knowledge-personal-lexicon';
const DATABASE_VERSION = 1;

export type StoreName = 'entries' | 'collections' | 'settings';

export function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) {
      reject(new Error('IndexedDB is not available in this browser.'));
      return;
    }
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains('entries')) database.createObjectStore('entries', { keyPath: 'id' });
      if (!database.objectStoreNames.contains('collections')) database.createObjectStore('collections', { keyPath: 'id' });
      if (!database.objectStoreNames.contains('settings')) database.createObjectStore('settings', { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open the local database.'));
    request.onblocked = () => reject(new Error('Another Lexora tab is blocking a local database upgrade.'));
  });
}

export function requestValue<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('A local database request failed.'));
  });
}

export function readAll<T>(database: IDBDatabase, store: StoreName): Promise<T[]> {
  const transaction = database.transaction(store, 'readonly');
  return requestValue(transaction.objectStore(store).getAll()) as Promise<T[]>;
}

export async function readOne<T>(database: IDBDatabase, store: StoreName, key: IDBValidKey): Promise<T | undefined> {
  const transaction = database.transaction(store, 'readonly');
  return (await requestValue(transaction.objectStore(store).get(key))) as T | undefined;
}

export function writeOne(database: IDBDatabase, store: StoreName, value: unknown): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(store, 'readwrite');
    transaction.objectStore(store).put(value);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not save the local record.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('The local save was cancelled.'));
  });
}

export function removeOne(database: IDBDatabase, store: StoreName, key: IDBValidKey): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(store, 'readwrite');
    transaction.objectStore(store).delete(key);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not delete the local record.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('The local deletion was cancelled.'));
  });
}

export function replaceStores(
  database: IDBDatabase,
  entries: unknown[],
  collections: unknown[],
  settings: unknown,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['entries', 'collections', 'settings'], 'readwrite');
    const entryStore = transaction.objectStore('entries');
    const collectionStore = transaction.objectStore('collections');
    const settingsStore = transaction.objectStore('settings');
    entryStore.clear();
    collectionStore.clear();
    settingsStore.clear();
    entries.forEach((entry) => entryStore.put(entry));
    collections.forEach((collection) => collectionStore.put(collection));
    settingsStore.put(settings);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not replace the local library.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('The library replacement was cancelled.'));
  });
}
