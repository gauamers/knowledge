import { describe, expect, it } from 'vitest';
import { auditLibrary } from './library-integrity';
import type { Collection, Entry } from './types';

function entry(overrides: Partial<Entry> = {}): Entry {
  return {
    id: 'entry-1', term: 'lucid', pronunciation: '', language: 'en-CA', partOfSpeech: 'adjective',
    level: '', definitions: [{ id: 'meaning-1', text: 'clear', examples: [], synonyms: [], antonyms: [] }],
    inflections: [], collocations: [], phrases: [], wordFamily: [], register: '', notes: '',
    tags: [], favourite: false, createdAt: '2026-01-01', updatedAt: '2026-01-01',
    ...overrides,
  };
}

function collection(overrides: Partial<Collection> = {}): Collection {
  return {
    id: 'collection-1', name: 'Vocabulary', description: '', colour: 'blue', entryIds: ['entry-1'],
    createdAt: '2026-01-01', updatedAt: '2026-01-01',
    ...overrides,
  };
}

describe('library integrity audit', () => {
  it('reports a clean library without modifying its contents', () => {
    const entries = [entry()];
    const collections = [collection()];
    const report = auditLibrary(entries, collections);
    expect(report.issues).toHaveLength(0);
    expect(entries[0].term).toBe('lucid');
    expect(collections[0].entryIds).toEqual(['entry-1']);
  });

  it('detects duplicate IDs and missing collection references', () => {
    const report = auditLibrary([entry(), entry({ term: 'bright' })], [
      collection({ entryIds: ['entry-1', 'missing-id'] }),
    ]);
    expect(report.issues.map((issue) => issue.code)).toContain('duplicate-entry-id');
    expect(report.issues.map((issue) => issue.code)).toContain('missing-entry-reference');
  });

  it('warns about entries without definitions and duplicate terms', () => {
    const report = auditLibrary([
      entry({ definitions: [] }),
      entry({ id: 'entry-2' }),
    ], []);
    expect(report.issues.map((issue) => issue.code)).toContain('missing-definition');
    expect(report.issues.map((issue) => issue.code)).toContain('duplicate-term');
  });

  it('does not treat repeated terms as errors', () => {
    const report = auditLibrary([entry(), entry({ id: 'entry-2' })], []);
    const duplicate = report.issues.find((issue) => issue.code === 'duplicate-term');
    expect(duplicate?.severity).toBe('warning');
  });
});
