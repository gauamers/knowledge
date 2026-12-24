import { describe, expect, it, vi } from 'vitest';
import { runBootChecks, type BootCheck } from './boot-checks';

describe('Boot diagnostics', () => {
  it('confirms each module boundary immediately and in sequence', async () => {
    const checks: BootCheck[] = [
      { id: 'runtime', file: 'src/app/app.ts', verify: vi.fn() },
      { id: 'storage', file: 'src/data/factory.ts', verify: vi.fn() },
    ];
    const report = vi.fn();

    await runBootChecks(checks, report, new AbortController().signal);

    expect(report).toHaveBeenNthCalledWith(1, 'runtime', 'checking');
    expect(report).toHaveBeenNthCalledWith(2, 'runtime', 'passed');
    expect(report).toHaveBeenNthCalledWith(3, 'storage', 'checking');
    expect(report).toHaveBeenNthCalledWith(4, 'storage', 'passed');
  });

  it('identifies the exact module that fails and stops the sequence', async () => {
    const checks: BootCheck[] = [
      { id: 'runtime', file: 'src/app/app.ts', verify: vi.fn() },
      { id: 'storage', file: 'src/data/factory.ts', verify: () => { throw new Error('Contrato indisponível.'); } },
      { id: 'styles', file: 'src/styles/index.css', verify: vi.fn() },
    ];
    const report = vi.fn();

    await expect(runBootChecks(checks, report, new AbortController().signal))
      .rejects.toThrow('src/data/factory.ts: Contrato indisponível.');
    expect(report).toHaveBeenLastCalledWith('storage', 'failed', 'Contrato indisponível.');
    expect(checks[2].verify).not.toHaveBeenCalled();
  });

  it('stops immediately when the startup deadline aborts the sequence', async () => {
    const controller = new AbortController();
    const report = vi.fn();
    const checks: BootCheck[] = [
      { id: 'runtime', file: 'src/app/app.ts', verify: () => controller.abort() },
    ];

    await expect(runBootChecks(checks, report, controller.signal))
      .rejects.toThrow('A inicialização foi interrompida.');
    expect(report).toHaveBeenCalledTimes(1);
  });
});
