import type { LexoraApp } from '../app/app';
import { createBootChecks, runBootChecks } from './boot-checks';
import { BootScreen } from './boot-screen';

export async function runBootSequence(app: LexoraApp, root: HTMLElement): Promise<void> {
  if (window.__LEXORA_BOOT_TIMED_OUT) return;
  const controller = new AbortController();
  const screen = new BootScreen(root);
  window.__LEXORA_BOOT_ABORT = () => controller.abort();
  screen.start();
  try {
    await runBootChecks(
      createBootChecks(app, root),
      (id, status, error) => screen.markCheck(id, status, error),
      controller.signal,
      500,
    );
    if (controller.signal.aborted) return;
    await app.init((stage) => screen.setPhase(stage), controller.signal);
    if (controller.signal.aborted || window.__LEXORA_BOOT_TIMED_OUT) return;
    screen.complete();
  } catch (error) {
    if (controller.signal.aborted || window.__LEXORA_BOOT_TIMED_OUT) return;
    screen.fail(error);
  }
}
