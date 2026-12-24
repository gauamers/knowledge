import type { AppRuntime } from '../core/runtime-contract';

export class SettingsController {
  constructor(private readonly runtime: AppRuntime) {}

  async handleChange(event: Event): Promise<void> {
    const target = event.target as HTMLSelectElement;
    if (target.dataset.settingFont === undefined) return;
    const scale = Number(target.value);
    if (!Number.isFinite(scale) || scale < 0.8 || scale > 1.5) {
      this.runtime.notify('A escala de leitura seleccionada não é válida.', 'error');
      return;
    }
    try {
      this.runtime.state.settings = { ...this.runtime.state.settings, fontScale: scale };
      await this.runtime.store.saveSettings(this.runtime.state.settings);
      this.runtime.render();
      this.runtime.notify('Preferência de leitura actualizada.');
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Não foi possível guardar a preferência.', 'error');
    }
  }
}
