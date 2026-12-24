import type { PageFeature } from '../../core/feature-registry';
import { renderLibrary } from '../../views/library';

export const libraryFeature: PageFeature = {
  id: 'library',
  title: 'Biblioteca',
  navigation: { label: 'Biblioteca', icon: 'book' },
  render: ({ state }) => renderLibrary(state.entries),
};
