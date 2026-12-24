import type { AppRuntime } from '../core/runtime-contract';
import { createBackup, downloadBackup, parseBackup } from '../../data/backup';

export class BackupController {
  constructor(private readonly runtime: AppRuntime) {}

  triggerPicker(): void {
    this.runtime.root.querySelector<HTMLInputElement>('#backup-file')?.click();
  }

  async handleChange(event: Event): Promise<void> {
    const target = event.target as HTMLInputElement;
    if (target.type !== 'file' || target.id !== 'backup-file') return;
    const file = target.files?.[0];
    if (!file) return;

    try {
      const payload = await parseBackup(file);
      this.runtime.state.modal = { type: 'import', payload, filename: file.name };
      this.runtime.render();
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Não foi possível importar a cópia.', 'error');
    } finally {
      target.value = '';
    }
  }

  async confirmImport(): Promise<void> {
    if (this.runtime.state.modal?.type !== 'import') return;
    try {
      const payload = this.runtime.state.modal.payload;
      await this.runtime.store.replaceAll(payload.entries, payload.collections, { ...payload.settings, seeded: true });
      await this.runtime.refresh();
      this.runtime.state.modal = null;
      this.runtime.state.view = 'library';
      this.runtime.state.exerciseId = this.runtime.state.entries[0]?.id;
      this.runtime.notify('Cópia importada e validada com sucesso.');
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Não foi possível substituir a biblioteca.', 'error');
    }
  }

  async exportBackup(): Promise<void> {
    try {
      const [entries, collections, settings] = await Promise.all([
        this.runtime.store.listEntries(),
        this.runtime.store.listCollections(),
        this.runtime.store.getSettings(),
      ]);
      downloadBackup(createBackup(entries, collections, settings));
      await this.runtime.store.saveSettings({ ...settings, lastBackupAt: new Date().toISOString() });
      await this.runtime.refresh();
      this.runtime.notify('Cópia de segurança preparada para guardar.');
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Não foi possível exportar a cópia.', 'error');
    }
  }
}
