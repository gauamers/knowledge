import type { LexoraApp } from '../app/app';
import { escapeHtml } from '../domain/format';

export type BootCheckStatus = 'checking' | 'passed' | 'failed';
export interface BootCheck { id: string; file: string; verify(): void | Promise<void>; }
export type BootCheckReporter = (id: string, status: BootCheckStatus, error?: string) => void;

function assertNotAborted(signal: AbortSignal): void {
  if (signal.aborted) throw new Error('A inicialização foi interrompida.');
}

function pause(milliseconds: number, signal: AbortSignal): Promise<void> {
  if (milliseconds <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal.aborted) { reject(new Error('A inicialização foi interrompida.')); return; }
    const timer = window.setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, milliseconds);
    const abort = () => { window.clearTimeout(timer); reject(new Error('A inicialização foi interrompida.')); };
    signal.addEventListener('abort', abort, { once: true });
  });
}

export function createBootChecks(app: LexoraApp, root: HTMLElement): BootCheck[] {
  return [
    { id: 'runtime', file: 'src/app/app.ts', verify: () => {
      if (!root.isConnected || typeof app.init !== 'function' || typeof app.render !== 'function') {
        throw new Error('O ponto de entrada da aplicação não está disponível.');
      }
    } },
    { id: 'features', file: 'src/app/features/registry.ts', verify: () => {
      const registered = app.features.list();
      const required = ['library', 'dictionary', 'entry'];
      const missing = required.filter((feature) => !registered.includes(feature as typeof registered[number]));
      if (missing.length) throw new Error('Recursos essenciais ausentes: ' + missing.join(', '));
    } },
    { id: 'storage', file: 'src/data/factory.ts', verify: () => {
      const methods = ['init', 'listEntries', 'listCollections', 'getSettings', 'getStorageMode'];
      const unavailable = methods.filter((method) => typeof (app.store as unknown as Record<string, unknown>)[method] !== 'function');
      if (unavailable.length) throw new Error('Contrato de armazenamento incompleto: ' + unavailable.join(', '));
    } },
    { id: 'domain', file: 'src/domain/format.ts', verify: () => {
      if (typeof escapeHtml !== 'function' || escapeHtml('<lexora>') !== '&lt;lexora&gt;') {
        throw new Error('As funções essenciais do domínio não responderam como esperado.');
      }
    } },
    { id: 'styles', file: 'src/styles/index.css', verify: () => {
      const canvas = getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim();
      if (!canvas) throw new Error('As folhas de estilo principais ainda não foram aplicadas.');
    } },
  ];
}

export async function runBootChecks(
  checks: BootCheck[], report: BootCheckReporter, signal: AbortSignal, pacingMs = 500,
): Promise<void> {
  for (let index = 0; index < checks.length; index += 1) {
    assertNotAborted(signal);
    const check = checks[index];
    report(check.id, 'checking');
    try {
      await check.verify();
      assertNotAborted(signal);
      report(check.id, 'passed');
    } catch (error) {
      if (signal.aborted) throw new Error('A inicialização foi interrompida.');
      const message = error instanceof Error ? error.message : 'Falha não identificada.';
      report(check.id, 'failed', message);
      throw new Error(check.file + ': ' + message);
    }
    if (index < checks.length - 1) await pause(pacingMs, signal);
  }
}
