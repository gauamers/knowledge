import { describe, expect, it } from 'vitest';
import type { BackupEnvelope, Collection, Entry } from '../domain/types';
import { DEFAULT_APP_SETTINGS } from '../domain/defaults';
import { parseBackup } from './backup';

const entry: Entry = {
  id: 'entry-one',
  term: 'luminous',
  pronunciation: '',
  language: 'en-CA',
  partOfSpeech: 'adjective',
  level: '',
  definitions: [{
    id: 'meaning-one',
    text: 'Giving off or reflecting light.',
    examples: [],
    synonyms: [],
    antonyms: [],
  }],
  inflections: [],
  collocations: [],
  phrases: [],
  wordFamily: [],
  register: '',
  notes: '',
  tags: [],
  favourite: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const collection: Collection = {
  id: 'dictionary-one',
  name: 'English',
  description: '',
  colour: 'blue',
  entryIds: [entry.id],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function payload(overrides: Partial<BackupEnvelope> = {}): BackupEnvelope {
  return {
    format: 'personal-dictionary-backup',
    schemaVersion: 1,
    exportedAt: '2026-01-01T00:00:00.000Z',
    entries: [entry],
    collections: [collection],
    settings: { ...DEFAULT_APP_SETTINGS, seeded: true },
    ...overrides,
  };
}

function fileFor(value: unknown): File {
  const text = JSON.stringify(value);
  return {
    name: 'personal-dictionary-backup.json',
    size: text.length,
    text: async () => text,
  } as File;
}

describe('backup validation', () => {
  it('imports backups created by earlier versions and exports the current format', async () => {
    const result = await parseBackup(fileFor(payload({ format: 'lexora-backup' })));
    expect(result.format).toBe('personal-dictionary-backup');
  });

  it('accepts a valid backup and normalises legacy dictionary defaults', async () => {
    const oldCollection = { id: collection.id, name: collection.name, entryIds: [entry.id] };
    const result = await parseBackup(fileFor(payload({ collections: [oldCollection as Collection] })));

    expect(result.collections).toHaveLength(1);
    expect(result.collections[0].format).toBe('compendium');
    expect(result.collections[0].display?.font).toBe('system');
    expect(result.collections[0].entryIds).toEqual([entry.id]);
  });

  it('adds the small-text default and normalises the removed Maximum size in older backups', async () => {
    const older = {
      ...payload(),
      settings: { key: 'app', interfaceLanguage: 'en-CA', fontScale: 1.4, seeded: true },
    };
    const result = await parseBackup(fileFor(older));
    expect(result.settings.fontScale).toBe(1.5);
    expect(result.settings.smallTextFont).toBe('legible');
  });

  it('preserves the selected interface locale in a backup', async () => {
    const saved = { ...payload(), settings: { ...DEFAULT_APP_SETTINGS, interfaceLanguage: 'pt-BR' as const } };
    const result = await parseBackup(fileFor(saved));
    expect(result.settings.interfaceLanguage).toBe('pt-BR');
  });

  it('rejects malformed dictionaries instead of silently dropping them', async () => {
    await expect(parseBackup(fileFor(payload({ collections: [null as unknown as Collection] }))))
      .rejects.toThrow('invalid structure');
  });

  it('rejects duplicate dictionary identifiers', async () => {
    await expect(parseBackup(fileFor(payload({ collections: [collection, { ...collection }] }))))
      .rejects.toThrow('duplicate dictionary identifiers');
  });

  it('rejects references to words absent from the backup', async () => {
    await expect(parseBackup(fileFor(payload({
      collections: [{ ...collection, entryIds: ['missing-entry'] }],
    }))))
      .rejects.toThrow('word that is missing');
  });

  it('rejects duplicate word references within a dictionary', async () => {
    await expect(parseBackup(fileFor(payload({
      collections: [{ ...collection, entryIds: [entry.id, entry.id] }],
    }))))
      .rejects.toThrow('duplicate word references');
  });
});
