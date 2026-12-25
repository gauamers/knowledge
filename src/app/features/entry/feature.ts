import type { PageFeature } from '../../core/feature-registry';
import { renderEntry } from '../../views/entry';

export const entryFeature: PageFeature = {
  id: 'entry',
  title: 'Lexical entry',
  render: ({ state }) => {
    const entry = state.entries.find((item) => item.id === state.selectedId);
    return entry
      ? renderEntry(entry, 'auto', {
          partOfSpeechOptions: state.settings.partOfSpeechOptions,
          format: 'compendium',
          backAction: 'nav',
          backLabel: 'Word search',
          activeRelationGroup: state.activeRelationGroup,
          backView: 'dictionary',
        })
      : '<section class="page-view"><div class="empty-panel"><h2>Entry not found</h2><button class="button button--quiet" data-action="nav" data-view="dictionary">Back to word search</button></div></section>';
  },
};
