import type { PageFeature } from '../../core/feature-registry';
import { renderEntry } from '../../views/entry';

export const entryFeature: PageFeature = {
  id: 'entry',
  title: 'Lexical entry',
  render: ({ state }) => {
    const selected = state.entries.find((entry) => entry.id === state.selectedId);
    return selected
      ? renderEntry(selected, state.settings.writingDirection ?? 'auto')
      : '<section class="page-view"><div class="empty-panel"><h2>Entry not found</h2><button class="button button--quiet" data-action="nav" data-view="dictionary">Back to dictionary</button></div></section>';
  },
};
