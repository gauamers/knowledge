import type { ActionRegistry } from '../core/action-registry';
import type { AppRuntime } from '../core/runtime-contract';

export function registerNavigationActions(actions: ActionRegistry, runtime: AppRuntime): void {
  actions.register('nav', (element) => {
    const view = element.dataset.view;
    if (view) runtime.navigate(view as Parameters<AppRuntime['navigate']>[0]);
  });
  actions.register('open-entry', (element) => {
    const id = element.dataset.id;
    if (!id) return;
    runtime.state.selectedId = id;
    runtime.navigate('entry');
  });
}
