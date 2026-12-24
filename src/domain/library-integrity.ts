import type { Collection, Entry } from './types';
import { normalise } from './format';

export interface LibraryIntegrityIssue {
  severity: 'error' | 'warning';
  code: string;
  title: string;
  detail: string;
}

export interface LibraryIntegrityReport {
  checkedAt: string;
  entriesChecked: number;
  collectionsChecked: number;
  issues: LibraryIntegrityIssue[];
}

function duplicateValues(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return [...duplicates];
}

/** Read-only consistency audit. It never edits, deletes, or repairs user content. */
export function auditLibrary(entries: Entry[], collections: Collection[]): LibraryIntegrityReport {
  const issues: LibraryIntegrityIssue[] = [];
  const entryIds = new Set(entries.map((entry) => entry.id));
  const collectionIds = new Set(collections.map((collection) => collection.id));

  for (const id of duplicateValues(entries.map((entry) => entry.id))) {
    issues.push({
      severity: 'error',
      code: 'duplicate-entry-id',
      title: 'Duplicate entry identifier',
      detail: 'More than one entry uses the identifier ' + id + '.',
    });
  }

  for (const id of duplicateValues(collections.map((collection) => collection.id))) {
    issues.push({
      severity: 'error',
      code: 'duplicate-collection-id',
      title: 'Duplicate dictionary identifier',
      detail: 'More than one dictionary uses the identifier ' + id + '.',
    });
  }

  for (const entry of entries) {
    if (!entry.term.trim()) {
      issues.push({
        severity: 'error',
        code: 'empty-term',
        title: 'Entry has no headword or expression',
        detail: 'An entry does not have a headword.',
      });
    }
    if (!entry.definitions.length || !entry.definitions.some((definition) => definition.text.trim())) {
      issues.push({
        severity: 'warning',
        code: 'missing-definition',
        title: 'Entry has no completed definition',
        detail: 'The entry "' + (entry.term.trim() || 'Untitled') + '" needs at least one definition.',
      });
    }
  }

  for (const collection of collections) {
    if (!collection.name.trim()) {
      issues.push({
        severity: 'warning',
        code: 'empty-collection-name',
        title: 'Dictionary has no name',
        detail: 'A dictionary has no title.',
      });
    }
    const missing = collection.entryIds.filter((id) => !entryIds.has(id));
    for (const id of missing) {
      issues.push({
        severity: 'error',
        code: 'missing-entry-reference',
        title: 'Entry reference does not exist',
        detail: 'The dictionary "' + (collection.name || 'Untitled') + '" refers to an entry that does not exist (' + id + ').',
      });
    }
  }

  const termKeys = entries.map((entry) => entry.language + ':' + normalise(entry.term));
  for (const key of duplicateValues(termKeys)) {
    const [language, term] = key.split(':');
    issues.push({
      severity: 'warning',
      code: 'duplicate-term',
      title: 'Repeated term in the same language',
      detail: '"' + term + '" appears more than once in ' + language + '. This may be intentional, for example, with homonyms.',
    });
  }

  // Keep the collectionIds read so the audit explicitly checks identity uniqueness.
  void collectionIds;

  return {
    checkedAt: new Date().toISOString(),
    entriesChecked: entries.length,
    collectionsChecked: collections.length,
    issues,
  };
}
