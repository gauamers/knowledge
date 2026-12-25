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
