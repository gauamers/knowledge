import { describe, expect, it } from 'vitest';
import { createFeatureRegistry } from './registry';

describe('feature configuration', () => {
  it('keeps the lexical core available when optional pages are disabled', () => {
    const registry = createFeatureRegistry({ practice: false, settings: false });

    expect(registry.has('library')).toBe(true);
    expect(registry.has('dictionary')).toBe(true);
    expect(registry.has('entry')).toBe(true);
    expect(registry.has('exercises')).toBe(false);
    expect(registry.has('settings')).toBe(false);
    expect(registry.navigation().map((item) => item.id)).toEqual(['library', 'dictionary']);
  });
});
