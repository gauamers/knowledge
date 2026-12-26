import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_APP_SETTINGS } from '../domain/defaults';
import { LOCAL_LIBRARY_KEY, migrateLocalLibrary } from './local-library';

const legacyKey = 'lexora.library.v2';
let values: Map<string, string>;

beforeEach(() => {
  values = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, String(value)); },
    removeItem: (key: string) => { values.delete(key); },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('local library namespace migration', () => {
  it('moves an existing library without losing its entries, collections, or settings', () => {
    const previous = {
      version: 2,
      entries: [{ id: 'saved-entry', term: 'steadfast' }],
      collections: [{ id: 'saved-dictionary', name: 'English', entryIds: ['saved-entry'] }],
      settings: { ...DEFAULT_APP_SETTINGS, seeded: true },
    };
    values.set(legacyKey, JSON.stringify(previous));

    const migrated = migrateLocalLibrary();

    expect(migrated.entries).toEqual(previous.entries);
    expect(migrated.collections[0].id).toBe('saved-dictionary');
    expect(JSON.parse(values.get(LOCAL_LIBRARY_KEY) ?? '{}').entries).toEqual(previous.entries);
    expect(values.has(legacyKey)).toBe(false);
  });

  it('does not overwrite a current library with an older copy', () => {
    const current = {
      version: 2,
      entries: [{ id: 'current-entry', term: 'current' }],
      collections: [],
      settings: { ...DEFAULT_APP_SETTINGS, seeded: true },
    };
    const previous = {
      version: 2,
      entries: [{ id: 'old-entry', term: 'old' }],
      collections: [],
      settings: { ...DEFAULT_APP_SETTINGS, seeded: true },
    };
    values.set(LOCAL_LIBRARY_KEY, JSON.stringify(current));
    values.set(legacyKey, JSON.stringify(previous));

    const migrated = migrateLocalLibrary();

    expect(migrated.entries).toEqual(current.entries);
    expect(values.has(legacyKey)).toBe(false);
  });

  it('preserves the previous copy if its contents cannot be read', () => {
    values.set(legacyKey, '{not-json');

    expect(() => migrateLocalLibrary()).toThrow('cannot be read');
    expect(values.get(legacyKey)).toBe('{not-json');
    expect(values.has(LOCAL_LIBRARY_KEY)).toBe(false);
  });
});
