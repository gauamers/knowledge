import type { ActionRegistry } from '../core/action-registry';
import type { SearchController } from '../controllers/search-controller';

export function registerLibraryActions(actions: ActionRegistry, search: SearchController): void {
  actions.register('filter-pos', (element) => search.filterByPartOfSpeech(element.dataset.pos ?? 'all'));
  actions.register('toggle-favourites-filter', () => search.toggleFavourites());
  actions.register('clear-search', () => search.clear());
}
