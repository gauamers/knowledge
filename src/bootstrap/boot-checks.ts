import type { DictionaryApp } from '../app/app';
import { escapeHtml } from '../domain/format';

export type BootCheckStatus = 'checking' | 'passed' | 'failed';
export interface BootCheck { id: string; file: string; verify(): void | Promise<void>; }
export type BootCheckReporter = (id: string, status: BootCheckStatus, error?: string) => void;

function assertNotAborted(signal: AbortSignal): void {
  if (signal.aborted) throw new Error('Startup was interrupted.');
}

export function createBootChecks(app: DictionaryApp, root: HTMLElement): BootCheck[] {
  return [
    { id: 'runtime', file: 'src/app/app.ts', verify: () => {
      if (!root.isConnected || typeof app.init !== 'function' || typeof app.render !== 'function') {
        throw new Error('The application entry point is unavailable.');
      }
    } },
    { id: 'features', file: 'src/app/features/registry.ts', verify: () => {
      const registered = app.features.list();
      const required = ['library', 'dictionary', 'entry'];
      const missing = required.filter((feature) => !registered.includes(feature as typeof registered[number]));
      if (missing.length) throw new Error('Missing essential resources: ' + missing.join(', '));
    } },
    { id: 'storage', file: 'src/data/factory.ts', verify: () => {
      const methods = ['init', 'listEntries', 'listCollections', 'getSettings', 'getStorageMode'];
      const unavailable = methods.filter((method) => typeof (app.store as unknown as Record<string, unknown>)[method] !== 'function');
      if (unavailable.length) throw new Error('Incomplete storage contract: ' + unavailable.join(', '));
    } },
    { id: 'domain', file: 'src/domain/format.ts', verify: () => {
      if (typeof escapeHtml !== 'function' || escapeHtml('<dictionary>') !== '&lt;dictionary&gt;') {
        throw new Error('Essential domain functions did not respond as expected.');
      }
    } },
    { id: 'styles', file: 'src/styles/index.css', verify: () => {
      const canvas = getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim();
      if (!canvas) throw new Error('The main stylesheets have not been applied.');
    } },
  ];
}

/**
 * Verifies module contracts immediately. These checks are deliberately not
 * paced with artificial delays: a fast device should not be slowed down just
 * to make progress indicators animate.
 */
export async function runBootChecks(
  checks: BootCheck[],
  report: BootCheckReporter,
  signal: AbortSignal,
): Promise<void> {
  for (const check of checks) {
    assertNotAborted(signal);
    report(check.id, 'checking');

    try {
      await check.verify();
      assertNotAborted(signal);
      report(check.id, 'passed');
    } catch (error) {
      if (signal.aborted) throw new Error('Startup was interrupted.');
      const message = error instanceof Error ? error.message : 'Unidentified error.';
      report(check.id, 'failed', message);
      throw new Error(check.file + ': ' + message);
    }
  }
}
