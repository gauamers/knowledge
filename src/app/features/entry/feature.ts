import type { PageFeature } from '../../core/feature-registry';
import { renderEntry } from '../../views/entry';

export const entryFeature: PageFeature = {
  id: 'entry',
  title: 'Entrada lexical',
  render: ({ state }) => {
    const selected = state.entries.find((entry) => entry.id === state.selectedId);
    return selected
      ? renderEntry(selected, state.settings.writingDirection ?? 'auto')
      : '<section class="page-view"><div class="empty-panel"><h2>Entrada não encontrada</h2><button class="button button--quiet" data-action="nav" data-view="dictionary">Voltar ao dicionário</button></div></section>';
  },
};
