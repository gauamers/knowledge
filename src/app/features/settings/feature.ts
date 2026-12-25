import type { PageFeature } from '../../core/feature-registry';
import { renderSettings } from '../../views/settings';

export const settingsFeature: PageFeature = {
  id: 'settings',
  title: 'Settings',
  navigation: { label: 'Settings', icon: 'settings' },
  render: ({ state, storageMode }) => renderSettings(storageMode, state.settings, state.settingsSection, state.integrityReport, state.collections),
};
