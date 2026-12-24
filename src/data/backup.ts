import type { AppSettings, BackupEnvelope, Collection, Entry } from '../domain/types';
import { validateEntry } from '../domain/validation';
import { DEFAULT_APP_SETTINGS } from '../domain/defaults';

const MAX_BACKUP_BYTES = 10 * 1024 * 1024;

export function createBackup(entries: Entry[], collections: Collection[], settings: AppSettings): BackupEnvelope {
  return {
    format: 'lexora-backup',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    entries,
    collections,
    settings,
  };
}

export function downloadBackup(payload: BackupEnvelope): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'lexora-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function parseBackup(file: File): Promise<BackupEnvelope> {
  if (file.size > MAX_BACKUP_BYTES) throw new Error('O ficheiro ultrapassa o limite de 10 MB.');
  if (!file.name.toLowerCase().endsWith('.json')) throw new Error('Seleccione um ficheiro JSON de cópia de segurança.');
  const raw: unknown = JSON.parse(await file.text());
  if (!raw || typeof raw !== 'object') throw new Error('O conteúdo do ficheiro não é válido.');
  const payload = raw as Partial<BackupEnvelope>;
  // Accept the old format so backups created before the rebrand remain restorable.
  if ((payload.format !== 'lexora-backup' && payload.format !== 'knowledge-backup') || payload.schemaVersion !== 1) {
    throw new Error('Este ficheiro não é uma cópia de segurança compatível da Lexora.');
  }
  if (!Array.isArray(payload.entries) || !Array.isArray(payload.collections) || !payload.settings) {
    throw new Error('A cópia de segurança está incompleta.');
  }
  if (!payload.entries.every(validateEntry)) throw new Error('Uma ou mais entradas têm uma estrutura inválida.');
  const ids = new Set<string>();
  for (const entry of payload.entries) {
    if (ids.has(entry.id)) throw new Error('A cópia contém identificadores de entrada duplicados.');
    ids.add(entry.id);
  }
  const collections = payload.collections.filter((collection): collection is Collection =>
    Boolean(collection && typeof collection.id === 'string' && typeof collection.name === 'string' && Array.isArray(collection.entryIds)),
  );
  const settings = { ...DEFAULT_APP_SETTINGS, ...(payload.settings as AppSettings) };
  if (settings.key !== 'app' || !Number.isFinite(settings.fontScale)) {
    throw new Error('As preferências guardadas não são válidas.');
  }
  return {
    format: 'lexora-backup',
    schemaVersion: 1,
    exportedAt: typeof payload.exportedAt === 'string' ? payload.exportedAt : new Date().toISOString(),
    entries: payload.entries,
    collections,
    settings,
  };
}
