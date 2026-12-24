import { describe, expect, it, vi } from 'vitest';
import { ActionRegistry } from './action-registry';

describe('ActionRegistry', () => {
  it('dispatches a registered action and allows its removal', async () => {
    const registry = new ActionRegistry();
    const handler = vi.fn();
    const dispose = registry.register('sample', handler);
    const element = {} as HTMLElement;
    const dispatched = await registry.dispatch('sample', element, new Event('click'));

    expect(dispatched).toBe(true);
    expect(handler).toHaveBeenCalledOnce();

    dispose();
    expect(await registry.dispatch('sample', element, new Event('click'))).toBe(false);
  });

  it('rejects duplicate action names', () => {
    const registry = new ActionRegistry();
    registry.register('sample', () => undefined);
    expect(() => registry.register('sample', () => undefined)).toThrow('Action already registered');
  });
});
