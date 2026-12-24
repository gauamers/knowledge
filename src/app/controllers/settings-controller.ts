import type { LanguageCode } from '../../domain/types';
import type { AppRuntime } from '../core/runtime-contract';

const SUPPORTED_LANGUAGES: LanguageCode[] = ['en-CA', 'en-US', 'en-GB', 'es-MX', 'es-AR', 'pt-BR', 'other'];

export class SettingsController {
  constructor(private readonly runtime: AppRuntime) {}

  async handleChange(event: Event): Promise<void> {
    const target = event.target as HTMLSelectElement;
    const current = this.runtime.state.settings;
    let nextSettings = current;
    let successMessage = '';

    if (target.dataset.settingFont !== undefined) {
      const scale = Number(target.value);
      if (!Number.isFinite(scale) || scale < 0.8 || scale > 1.5) {
        this.runtime.notify('A escala de leitura seleccionada não é válida.', 'error');
        return;
      }
      nextSettings = { ...current, fontScale: scale };
      successMessage = 'Tamanho do texto actualizado.';
    } else if (target.dataset.settingLanguage !== undefined) {
      const language = target.value as LanguageCode;
      if (!SUPPORTED_LANGUAGES.includes(language)) {
        this.runtime.notify('O idioma seleccionado não é válido.', 'error');
        return;
      }
      nextSettings = { ...current, defaultLanguage: language };
      successMessage = 'Idioma padrão actualizado para novas entradas.';
    } else {
      return;
    }

    try {
      await this.runtime.store.saveSettings(nextSettings);
      this.runtime.state.settings = nextSettings;
      this.runtime.render();
      this.runtime.notify(successMessage);
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Não foi possível guardar esta preferência.', 'error');
    }
  }
}
