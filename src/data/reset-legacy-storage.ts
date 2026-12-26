const LEGACY_LOCAL_KEYS = [
  'knowledge.entries.v1',
  'knowledge.collections.v1',
  'knowledge.settings.v1',
  '__dictionary_storage_probe__',
] as const;

const LEGACY_DATABASE = 'knowledge-personal-lexicon';

export interface StorageCleanupReport {
  removedLocalKeys: number;
  serviceWorkersRemoved: number;
  cachesRemoved: number;
  legacyDatabaseRemovalRequested: boolean;
}

function requestLegacyDatabaseRemoval(): Promise<boolean> {
  if (!('indexedDB' in globalThis)) return Promise.resolve(false);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(value);
    };

    const timer = window.setTimeout(() => finish(false), 700);
    try {
      const request = indexedDB.deleteDatabase(LEGACY_DATABASE);
      request.onsuccess = () => finish(true);
      request.onerror = () => finish(false);
      request.onblocked = () => finish(false);
    } catch {
      finish(false);
    }
  });
}

/**
 * Removes only legacy application state. It never calls localStorage.clear()
 * and never touches unrelated applications on the same origin.
 */
export async function cleanLegacyStorage(): Promise<StorageCleanupReport> {
  let removedLocalKeys = 0;
  let serviceWorkersRemoved = 0;
  let cachesRemoved = 0;

  try {
    for (const key of LEGACY_LOCAL_KEYS) {
      if (localStorage.getItem(key) !== null) {
        localStorage.removeItem(key);
        removedLocalKeys += 1;
      }
    }
  } catch {
    // The primary adapter will report whether storage is actually usable.
  }

  if ('caches' in window) {
    try {
      const keys = await caches.keys();
      const legacy = keys.filter((key) => key.startsWith('dictionary-shell-'));
      const removed = await Promise.all(legacy.map((key) => caches.delete(key)));
      cachesRemoved = removed.filter(Boolean).length;
    } catch {
      // Cache cleanup is best-effort and is not allowed to block the library.
    }
  }

  if ('serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      const scoped = registrations.filter((registration) =>
        new URL(registration.scope).pathname.startsWith('/dictionary/'),
      );
      const removed = await Promise.all(scoped.map((registration) => registration.unregister()));
      serviceWorkersRemoved = removed.filter(Boolean).length;
    } catch {
      // Service-worker cleanup is best-effort.
    }
  }

  const legacyDatabaseRemovalRequested = await requestLegacyDatabaseRemoval();

  return { removedLocalKeys, serviceWorkersRemoved, cachesRemoved, legacyDatabaseRemovalRequested };
}
