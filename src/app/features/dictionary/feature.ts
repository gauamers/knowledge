import type { PageFeature } from '../../core/feature-registry';
import { searchEntries } from '../../../domain/search';
import { renderDictionary } from '../../views/dictionary';

export const dictionaryFeature: PageFeature = {
  id: 'dictionary',
  title: 'Dicionário',
  navigation: { label: 'Dicionário', icon: 'search' },
  render: ({ state }) => renderDictionary({
    entries: searchEntries(state.entries, {
      query: state.search,
      partOfSpeech: state.partOfSpeech,
      favouritesOnly: state.favouritesOnly,
      sort: 'alphabetical',
    }),
    query: state.search,
    partOfSpeech: state.partOfSpeech,
    favouritesOnly: state.favouritesOnly,
  }),
};
