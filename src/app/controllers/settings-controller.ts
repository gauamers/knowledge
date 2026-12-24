import type { ContentFont, LanguageCode, LineSpacing, WritingDirection } from '../../domain/types';
import { canonicalLanguageTag } from '../../domain/format';
import type { AppRuntime } from '../core/runtime-contract';

export class SettingsController {
  constructor(private readonly runtime: AppRuntime) {}

  async handleChange(event: Event): Promise<void> {
    const target = event.target as HTMLInputElement | HTMLSelectElement;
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
      const language = canonicalLanguageTag(target.value);
      if (!language) {
        this.runtime.notify('Indica um código BCP 47 válido, como ru, ar, hi ou zh-Hans.', 'error');
        target.focus();
        return;
      }
      nextSettings = { ...current, defaultLanguage: language as LanguageCode };
      successMessage = 'Idioma padrão actualizado para novas entradas.';
    } else if (target.dataset.settingDirection !== undefined) {
      const direction = target.value as WritingDirection;
      if (!['auto', 'ltr', 'rtl'].includes(direction)) {
        this.runtime.notify('A direcção de escrita seleccionada não é válida.', 'error');
        return;
      }
      nextSettings = { ...current, writingDirection: direction };
      successMessage = 'Preferência de direcção de escrita actualizada.';
    } else if (target.dataset.settingContentFont !== undefined) {
      const font = target.value as ContentFont;
      if (!['system', 'serif', 'mono'].includes(font)) {
        this.runtime.notify('A família tipográfica seleccionada não é válida.', 'error');
        return;
      }
      nextSettings = { ...current, contentFont: font };
      successMessage = 'Fonte de leitura actualizada.';
    } else if (target.dataset.settingLineSpacing !== undefined) {
      const spacing = target.value as LineSpacing;
      if (!['compact', 'normal', 'relaxed'].includes(spacing)) {
        this.runtime.notify('O espaçamento seleccionado não é válido.', 'error');
        return;
      }
      nextSettings = { ...current, lineSpacing: spacing };
      successMessage = 'Espaçamento da leitura actualizado.';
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
