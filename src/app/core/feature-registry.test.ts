import { describe, expect, it } from 'vitest';
import { FeatureRegistry } from './feature-registry';
import type { PageFeature } from './feature-registry';

describe('FeatureRegistry', () => {
  it('can unregister a page without affecting other registered pages', () => {
    const registry = new FeatureRegistry();
    const page: PageFeature = {
      id: 'exercises',
      title: 'Praticar',
      navigation: { label: 'Praticar', icon: 'spark' },
      render: () => '<section>practice</section>',
    };
    const remove = registry.register(page);
    expect(registry.has('exercises')).toBe(true);
    expect(registry.navigation()).toHaveLength(1);

    remove();
    expect(registry.has('exercises')).toBe(false);
    expect(registry.render('exercises', { state: {} as never, storageMode: 'localstorage' })).toBeUndefined();
  });
});
