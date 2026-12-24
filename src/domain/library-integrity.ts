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

/**
 * Read-only consistency audit. It never edits, deletes or repairs user content.
 */
export function auditLibrary(entries: Entry[], collections: Collection[]): LibraryIntegrityReport {
  const issues: LibraryIntegrityIssue[] = [];
  const entryIds = new Set(entries.map((entry) => entry.id));
  const collectionIds = new Set(collections.map((collection) => collection.id));

  for (const id of duplicateValues(entries.map((entry) => entry.id))) {
    issues.push({
      severity: 'error',
      code: 'duplicate-entry-id',
      title: 'Identificador de entrada repetido',
      detail: 'Existe mais de uma entrada com o identificador ' + id + '.',
    });
  }

  for (const id of duplicateValues(collections.map((collection) => collection.id))) {
    issues.push({
      severity: 'error',
      code: 'duplicate-collection-id',
      title: 'Identificador de dicionário repetido',
      detail: 'Existe mais de um dicionário com o identificador ' + id + '.',
    });
  }

  for (const entry of entries) {
    if (!entry.term.trim()) {
      issues.push({
        severity: 'error',
        code: 'empty-term',
        title: 'Entrada sem palavra ou expressão',
        detail: 'Uma entrada não possui um termo preenchido.',
      });
    }
    if (!entry.definitions.length || !entry.definitions.some((definition) => definition.text.trim())) {
      issues.push({
        severity: 'warning',
        code: 'missing-definition',
        title: 'Entrada sem definição preenchida',
        detail: 'A entrada “' + (entry.term.trim() || 'sem título') + '” precisa de pelo menos uma definição.',
      });
    }
  }

  for (const collection of collections) {
    if (!collection.name.trim()) {
      issues.push({
        severity: 'warning',
        code: 'empty-collection-name',
        title: 'Dicionário sem nome',
        detail: 'Um dicionário está sem título.',
      });
    }
    const missing = collection.entryIds.filter((id) => !entryIds.has(id));
    for (const id of missing) {
      issues.push({
        severity: 'error',
        code: 'missing-entry-reference',
        title: 'Referência de entrada inexistente',
        detail: 'O dicionário “' + (collection.name || 'sem título') + '” referencia uma entrada que não existe (' + id + ').',
      });
    }
  }

  const termKeys = entries.map((entry) => entry.language + ':' + normalise(entry.term));
  for (const key of duplicateValues(termKeys)) {
    const [language, term] = key.split(':');
    issues.push({
      severity: 'warning',
      code: 'duplicate-term',
      title: 'Termo repetido no mesmo idioma',
      detail: '“' + term + '” aparece mais de uma vez em ' + language + '. Pode ser intencional, por exemplo em casos de homónimos.',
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
