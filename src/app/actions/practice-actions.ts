import type { ActionRegistry } from '../core/action-registry';
import type { AppRuntime } from '../core/runtime-contract';

export function registerPracticeActions(actions: ActionRegistry, runtime: AppRuntime): void {
  actions.register('reveal-answer', () => {
    runtime.state.exerciseRevealed = true;
    runtime.render();
  });
  actions.register('next-card', () => {
    const candidates = runtime.state.entries;
    if (candidates.length) {
      const currentIndex = candidates.findIndex((entry) => entry.id === runtime.state.exerciseId);
      runtime.state.exerciseId = candidates[(currentIndex + 1) % candidates.length].id;
    }
    runtime.state.exerciseRevealed = false;
    runtime.render();
  });
}
