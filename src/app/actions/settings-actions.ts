import type { ActionRegistry } from '../core/action-registry';
import type { AppRuntime } from '../core/runtime-contract';
import type { SettingsController } from '../controllers/settings-controller';

export function registerSettingsActions(
  actions: ActionRegistry,
  runtime: AppRuntime,
  settings: SettingsController,
): void {
  actions.register('open-donation-modal', () => {
    runtime.state.modal = { type: 'donations' };
    runtime.render();
  });
  actions.register('copy-donation-pix-key', async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable.');
      await navigator.clipboard.writeText('b31bea2a-5133-480d-b767-0ded5a0ff832');
      runtime.notify('Pix key copied to clipboard.');
    } catch {
      runtime.notify('Could not copy automatically. Select the Pix key and copy it manually.', 'error');
    }
  });
  actions.register('add-part-option', () => settings.addPartOfSpeech());
  actions.register('move-part-option', (element) => {
    const id = element.dataset.id;
    const direction = Number(element.dataset.direction);
    if (id && (direction === -1 || direction === 1)) return settings.movePartOfSpeech(id, direction);
  });
  actions.register('delete-part-option', (element) => {
    const id = element.dataset.id;
    if (id) return settings.deletePartOfSpeech(id);
  });
  actions.register('reset-part-options', () => {
    runtime.state.modal = { type: 'reset-categories' };
    runtime.render();
  });
  actions.register('confirm-reset-part-options', () => settings.resetPartOfSpeech());
}
