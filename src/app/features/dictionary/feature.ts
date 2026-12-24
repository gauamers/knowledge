import type { PageFeature } from '../../core/feature-registry';
import { searchEntries } from '../../../domain/search';
import { renderDictionary } from '../../views/dictionary';

export const dictionaryFeature: PageFeature = {
  id: 'dictionary',
  title: 'Dicionário',
  navigation: { label: 'Palavras', icon: 'search' },
  render: ({ state }) => {
    const collection = state.collections.find((item) => item.id === state.selectedCollectionId);
    const scopedEntries = collection
      ? state.entries.filter((entry) => collection.entryIds.includes(entry.id))
      : state.entries;
    return renderDictionary({
      entries: searchEntries(scopedEntries, {
        query: state.search,
        partOfSpeech: state.partOfSpeech,
        favouritesOnly: state.favouritesOnly,
        sort: 'alphabetical',
      }),
      query: state.search,
      partOfSpeech: state.partOfSpeech,
      favouritesOnly: state.favouritesOnly,
      collectionName: collection?.name,
      writingDirection: state.settings.writingDirection ?? 'auto',
    });
  },
};
