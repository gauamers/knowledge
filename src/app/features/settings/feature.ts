import type { PageFeature } from '../../core/feature-registry';
import { renderSettings } from '../../views/settings';

export const settingsFeature: PageFeature = {
  id: 'settings',
  title: 'Dados & ajustes',
  navigation: { label: 'Dados & ajustes', icon: 'settings' },
  render: ({ state, storageMode }) => renderSettings(storageMode, state.settings),
};
