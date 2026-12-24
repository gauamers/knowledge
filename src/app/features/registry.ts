import { FeatureRegistry } from '../core/feature-registry';
import { FEATURE_FLAGS } from './feature-flags';
import type { OptionalFeatureFlags } from './feature-flags';
import { libraryFeature } from './library/feature';
import { dictionaryFeature } from './dictionary/feature';
import { entryFeature } from './entry/feature';
import { practiceFeature } from './practice/feature';
import { settingsFeature } from './settings/feature';

export function createFeatureRegistry(flags: OptionalFeatureFlags = FEATURE_FLAGS): FeatureRegistry {
  const registry = new FeatureRegistry();

  registry.register(libraryFeature);
  registry.register(dictionaryFeature);
  registry.register(entryFeature);

  if (flags.practice ?? true) registry.register(practiceFeature);
  if (flags.settings ?? true) registry.register(settingsFeature);

  return registry;
}
