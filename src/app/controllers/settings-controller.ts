import type { ContentFont, LineSpacing, SmallTextFont } from '../../domain/types';
import { DEFAULT_PART_OF_SPEECH_OPTIONS, INTERFACE_TEXT_SCALES } from '../../domain/defaults';
import { isInterfaceTheme } from '../../domain/theme-registry';
import { makeId } from '../../domain/validation';
import type { AppRuntime } from '../core/runtime-contract';

export class SettingsController {
  private saveQueue: Promise<void> = Promise.resolve();

  constructor(private readonly runtime: AppRuntime) {}

  private async persist(nextSettings: typeof this.runtime.state.settings, message: string): Promise<void> {
    const previousSettings = this.runtime.state.settings;
    this.runtime.state.settings = nextSettings;
    this.runtime.render();

    const save = this.saveQueue.then(async () => {
      try {
        await this.runtime.store.saveSettings(nextSettings);
        this.runtime.notify(message);
      } catch (error) {
        if (this.runtime.state.settings === nextSettings) {
          this.runtime.state.settings = previousSettings;
          this.runtime.render();
        }
        this.runtime.notify(error instanceof Error ? error.message : 'Could not save this preference.', 'error');
      }
    });
    this.saveQueue = save.catch(() => undefined);
    await save;
  }

  private readCategoryOptionsFromScreen(): typeof this.runtime.state.settings.partOfSpeechOptions | undefined {
    const rows = Array.from(this.runtime.root.querySelectorAll<HTMLElement>('[data-part-option-row]'));
    if (rows.length < 1 || rows.length > 30) {
      this.runtime.notify('Keep between 1 and 30 grammatical categories.', 'error');
      return undefined;
    }
    const options = rows.map((row) => ({
      id: row.dataset.optionId ?? '',
      label: row.querySelector<HTMLInputElement>('[data-part-option-field="label"]')?.value.trim() ?? '',
      description: row.querySelector<HTMLInputElement>('[data-part-option-field="description"]')?.value.trim().replace(/[\r\n]+/g, ' ') ?? '',
    }));
    if (options.some((option) => !option.id || !option.label)) {
      this.runtime.notify('Every category needs a name before it can be saved.', 'error');
      return undefined;
    }
    if (new Set(options.map((option) => option.id)).size !== options.length) {
      this.runtime.notify('Each category must have a unique internal identity.', 'error');
      return undefined;
    }
    return options;
  }

  async handleChange(event: Event): Promise<void> {
    const target = event.target as HTMLInputElement;
    const current = this.runtime.state.settings;
    let nextSettings = current;
    let successMessage = '';

    if (target.dataset.settingFont !== undefined) {
      const scale = Number(target.value);
      if (!INTERFACE_TEXT_SCALES.some((available) => Math.abs(available - scale) < 0.0001)) {
        this.runtime.notify('The selected text scale is not valid.', 'error');
        return;
      }
      nextSettings = { ...current, fontScale: scale };
      successMessage = 'Interface text size updated.';
    } else if (target.dataset.settingContentFont !== undefined) {
      const font = target.value as ContentFont;
      if (!['system', 'serif', 'mono'].includes(font)) {
        this.runtime.notify('The selected typeface is not valid.', 'error');
        return;
      }
      nextSettings = { ...current, contentFont: font };
      successMessage = 'Interface typeface updated.';
    } else if (target.dataset.settingSmallTextFont !== undefined) {
      const font = target.value as SmallTextFont;
      if (!['legible', 'match'].includes(font)) {
        this.runtime.notify('The selected small-text typeface is not valid.', 'error');
        return;
      }
      nextSettings = { ...current, smallTextFont: font };
      successMessage = font === 'legible' ? 'High-legibility text enabled.' : 'Small text now matches the interface typeface.';
    } else if (target.dataset.settingLineSpacing !== undefined) {
      const spacing = target.value as LineSpacing;
      if (!['compact', 'normal', 'relaxed'].includes(spacing)) {
        this.runtime.notify('The selected line spacing is not valid.', 'error');
        return;
      }
      nextSettings = { ...current, lineSpacing: spacing };
      successMessage = 'Interface line spacing updated.';
    } else if (target.dataset.settingHighContrast !== undefined) {
      nextSettings = { ...current, highContrast: target.checked };
      successMessage = target.checked ? 'Primary text contrast increased.' : 'Primary text contrast restored.';
    } else if (target.dataset.settingHighSecondaryContrast !== undefined) {
      nextSettings = { ...current, highSecondaryContrast: target.checked };
      successMessage = target.checked ? 'Secondary text contrast increased.' : 'Secondary text contrast restored.';
    } else if (target.dataset.settingTheme !== undefined) {
      const theme = target.value;
      if (!isInterfaceTheme(theme)) {
        this.runtime.notify('Choose either the dark or light theme.', 'error');
        return;
      }
      nextSettings = { ...current, theme };
      successMessage = theme === 'dark' ? 'Dark theme applied.' : 'Light theme applied.';
    } else if (target.dataset.partOptionField !== undefined) {
      const options = this.readCategoryOptionsFromScreen();
      if (!options) return;
      nextSettings = { ...current, partOfSpeechOptions: options };
      successMessage = 'Grammatical categories updated.';
    } else {
      return;
    }

    await this.persist(nextSettings, successMessage);
  }

  async addPartOfSpeech(): Promise<void> {
    const current = this.runtime.state.settings;
    const screenOptions = this.readCategoryOptionsFromScreen();
    if (!screenOptions) return;
    if (screenOptions.length >= 30) {
      this.runtime.notify('You can create up to 30 grammatical categories.', 'error');
      return;
    }
    const nextSettings = {
      ...current,
      partOfSpeechOptions: [...screenOptions, {
        id: makeId('category'),
        label: 'New category',
        description: '',
      }],
    };
    await this.persist(nextSettings, 'New category added.');
    this.runtime.state.settingsSection = 'categories';
    this.runtime.render();
  }

  async movePartOfSpeech(id: string, direction: -1 | 1): Promise<void> {
    const current = this.runtime.state.settings;
    const screenOptions = this.readCategoryOptionsFromScreen();
    if (!screenOptions) return;
    const options = [...screenOptions];
    const index = options.findIndex((option) => option.id === id);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= options.length) return;
    [options[index], options[nextIndex]] = [options[nextIndex], options[index]];
    await this.persist({ ...current, partOfSpeechOptions: options }, 'Category order updated.');
    this.runtime.state.settingsSection = 'categories';
    this.runtime.render();
  }

  async deletePartOfSpeech(id: string): Promise<void> {
    const current = this.runtime.state.settings;
    const screenOptions = this.readCategoryOptionsFromScreen();
    if (!screenOptions) return;
    if (screenOptions.length <= 1) {
      this.runtime.notify('At least one category must remain available.', 'error');
      return;
    }
    const selected = screenOptions.find((option) => option.id === id);
    if (!selected) return;
    const options = screenOptions.filter((option) => option.id !== id);
    await this.persist({ ...current, partOfSpeechOptions: options }, 'Category deleted. Existing entries have been preserved.');
    this.runtime.state.settingsSection = 'categories';
    this.runtime.render();
  }

  async resetPartOfSpeech(): Promise<void> {
    const options = DEFAULT_PART_OF_SPEECH_OPTIONS.map((option) => ({ ...option }));
    await this.persist({ ...this.runtime.state.settings, partOfSpeechOptions: options }, 'Original grammatical categories restored.');
    this.runtime.state.settingsSection = 'categories';
    this.runtime.state.modal = null;
    this.runtime.render();
  }
}
