import type { PageFeature } from '../../core/feature-registry';
import { renderLibrary } from '../../views/library';

export const libraryFeature: PageFeature = {
  id: 'library',
  title: 'Your dictionaries',
  navigation: { label: 'Dictionaries', icon: 'book' },
  render: ({ state }) => renderLibrary(
    state.collections,
    state.entries,
    'auto',
    state.selectedCollectionId,
    state.selectedId,
    state.activeRelationGroup,
    state.settings.partOfSpeechOptions,
  ),
};
