import type { ContentFont, LanguageCode, LineSpacing, WritingDirection } from '../../domain/types';
import { canonicalLanguageTag } from '../../domain/format';
import { isInterfaceTheme } from '../../domain/theme-registry';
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
        this.runtime.notify('The selected text scale is not valid.', 'error');
        return;
      }
      nextSettings = { ...current, fontScale: scale };
      successMessage = 'Text size updated.';
    } else if (target.dataset.settingLanguage !== undefined) {
      const language = canonicalLanguageTag(target.value);
      if (!language) {
        this.runtime.notify('Enter a valid BCP 47 language tag, such as ru, ar, hi, or zh-Hans.', 'error');
        target.focus();
        return;
      }
      nextSettings = { ...current, defaultLanguage: language as LanguageCode };
      successMessage = 'Default language for new entries updated.';
    } else if (target.dataset.settingDirection !== undefined) {
      const direction = target.value as WritingDirection;
      if (!['auto', 'ltr', 'rtl'].includes(direction)) {
        this.runtime.notify('The selected writing direction is not valid.', 'error');
        return;
      }
      nextSettings = { ...current, writingDirection: direction };
      successMessage = 'Writing direction preference updated.';
    } else if (target.dataset.settingContentFont !== undefined) {
      const font = target.value as ContentFont;
      if (!['system', 'serif', 'mono'].includes(font)) {
        this.runtime.notify('The selected typeface is not valid.', 'error');
        return;
      }
      nextSettings = { ...current, contentFont: font };
      successMessage = 'Reading typeface updated.';
    } else if (target.dataset.settingLineSpacing !== undefined) {
      const spacing = target.value as LineSpacing;
      if (!['compact', 'normal', 'relaxed'].includes(spacing)) {
        this.runtime.notify('The selected line spacing is not valid.', 'error');
        return;
      }
      nextSettings = { ...current, lineSpacing: spacing };
      successMessage = 'Reading line spacing updated.';
    } else if (target.dataset.settingTheme !== undefined) {
      const theme = target.value;
      if (!isInterfaceTheme(theme)) {
        this.runtime.notify('Choose either the dark or light theme.', 'error');
        return;
      }
      nextSettings = { ...current, theme };
      successMessage = theme === 'dark' ? 'Dark theme applied.' : 'Light theme applied.';
    } else {
      return;
    }

    try {
      await this.runtime.store.saveSettings(nextSettings);
      this.runtime.state.settings = nextSettings;
      this.runtime.render();
      this.runtime.notify(successMessage);
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Could not save this preference.', 'error');
    }
  }
}
