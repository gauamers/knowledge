import type { ActionRegistry } from '../core/action-registry';
import type { BackupController } from '../controllers/backup-controller';

export function registerBackupActions(actions: ActionRegistry, backup: BackupController): void {
  actions.register('export-backup', () => backup.exportBackup());
  actions.register('import-trigger', () => backup.triggerPicker());
  actions.register('confirm-import', () => backup.confirmImport());
}
