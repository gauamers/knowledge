import { describe, expect, it, vi } from 'vitest';
import type { AppSettings } from '../../domain/types';
import { DEFAULT_APP_SETTINGS } from '../../domain/defaults';
import type { AppRuntime } from '../core/runtime-contract';
import { SettingsController } from './settings-controller';

function categoryRow(id: string, label: string, description: string): HTMLElement {
  const labelInput = { value: label } as HTMLInputElement;
  const descriptionInput = { value: description } as HTMLInputElement;
  return {
    dataset: { optionId: id },
    querySelector: (selector: string) => selector.includes('"label"') ? labelInput : descriptionInput,
  } as unknown as HTMLElement;
}

function runtimeWithScreenCategories(rows: HTMLElement[], settings: AppSettings) {
  const saveSettings = vi.fn(async (_settings: AppSettings) => undefined);
  const runtime = {
    state: { settings, settingsSection: 'categories' },
    root: { querySelectorAll: () => rows },
    store: { saveSettings },
    render: vi.fn(),
    notify: vi.fn(),
  } as unknown as AppRuntime;
  return { runtime, saveSettings };
}

describe('SettingsController category editing', () => {
  it('keeps on-screen edits when a category is moved before the blur save settles', async () => {
    const settings: AppSettings = {
      ...DEFAULT_APP_SETTINGS,
      partOfSpeechOptions: [
        { id: 'noun', label: 'Old noun', description: 'Old noun description' },
        { id: 'verb', label: 'Old verb', description: 'Old verb description' },
      ],
    };
    const rows = [
      categoryRow('noun', 'Renamed noun', 'Edited noun description'),
      categoryRow('verb', 'Renamed verb', 'Edited verb description'),
    ];
    const { runtime, saveSettings } = runtimeWithScreenCategories(rows, settings);

    await new SettingsController(runtime).movePartOfSpeech('verb', -1);

    expect(saveSettings).toHaveBeenCalledOnce();
    const saved = saveSettings.mock.calls[0]?.[0] as AppSettings;
    expect(saved.partOfSpeechOptions).toEqual([
      { id: 'verb', label: 'Renamed verb', description: 'Edited verb description' },
      { id: 'noun', label: 'Renamed noun', description: 'Edited noun description' },
    ]);
  });
});


describe('SettingsController interface preferences', () => {
  function preferenceRuntime() {
    const settings: AppSettings = { ...DEFAULT_APP_SETTINGS };
    const saves: AppSettings[] = [];
    const runtime = {
      state: { settings },
      root: { querySelectorAll: () => [] },
      store: { saveSettings: vi.fn(async (next: AppSettings) => { saves.push({ ...next }); }) },
      render: vi.fn(),
      notify: vi.fn(),
    } as unknown as AppRuntime;
    return { runtime, saves };
  }

  it('applies typeface and line spacing to the saved interface preferences', async () => {
    const { runtime, saves } = preferenceRuntime();
    const controller = new SettingsController(runtime);

    await controller.handleChange({ target: { dataset: { settingContentFont: '' }, value: 'serif' } } as unknown as Event);
    await controller.handleChange({ target: { dataset: { settingLineSpacing: '' }, value: 'relaxed' } } as unknown as Event);

    expect(runtime.state.settings.contentFont).toBe('serif');
    expect(runtime.state.settings.lineSpacing).toBe('relaxed');
    expect(saves).toHaveLength(2);
    expect(saves[1]?.contentFont).toBe('serif');
    expect(saves[1]?.lineSpacing).toBe('relaxed');
  });

  it('saves the small-text typeface independently of the main interface typeface', async () => {
    const { runtime, saves } = preferenceRuntime();
    const controller = new SettingsController(runtime);

    await controller.handleChange({ target: { dataset: { settingSmallTextFont: '' }, value: 'match' } } as unknown as Event);

    expect(runtime.state.settings.smallTextFont).toBe('match');
    expect(saves[0]?.smallTextFont).toBe('match');
  });

  it('persists both contrast toggles independently', async () => {
    const { runtime, saves } = preferenceRuntime();
    const controller = new SettingsController(runtime);

    await controller.handleChange({ target: { dataset: { settingHighContrast: '' }, checked: true } } as unknown as Event);
    await controller.handleChange({ target: { dataset: { settingHighSecondaryContrast: '' }, checked: true } } as unknown as Event);

    expect(runtime.state.settings.highContrast).toBe(true);
    expect(runtime.state.settings.highSecondaryContrast).toBe(true);
    expect(saves[saves.length - 1]?.highContrast).toBe(true);
    expect(saves[saves.length - 1]?.highSecondaryContrast).toBe(true);
  });

  it('queues rapid changes without losing the earlier preference', async () => {
    const { runtime, saves } = preferenceRuntime();
    const controller = new SettingsController(runtime);

    const first = controller.handleChange({ target: { dataset: { settingHighContrast: '' }, checked: true } } as unknown as Event);
    const second = controller.handleChange({ target: { dataset: { settingHighSecondaryContrast: '' }, checked: true } } as unknown as Event);
    await Promise.all([first, second]);

    expect(saves).toHaveLength(2);
    expect(saves[1]?.highContrast).toBe(true);
    expect(saves[1]?.highSecondaryContrast).toBe(true);
    expect(runtime.state.settings.highContrast).toBe(true);
    expect(runtime.state.settings.highSecondaryContrast).toBe(true);
  });
});
