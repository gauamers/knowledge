import type { PageFeature } from '../../core/feature-registry';
import { renderLibrary } from '../../views/library';

export const libraryFeature: PageFeature = {
  id: 'library',
  title: 'Os teus dicionários',
  navigation: { label: 'Dicionários', icon: 'book' },
  render: ({ state }) => renderLibrary(state.collections, state.entries, state.settings.writingDirection ?? 'auto'),
};
