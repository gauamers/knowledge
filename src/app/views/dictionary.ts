import type { Entry, PartOfSpeech } from '../../domain/types';
import { escapeHtml, firstGrapheme, labelForPartOfSpeech } from '../../domain/format';
import { icon } from '../components/icons';
import { renderCustomSelect } from '../components/custom-select';

interface DictionaryOptions {
  entries: Entry[];
  query: string;
  partOfSpeech: PartOfSpeech | 'all';
  favouritesOnly: boolean;
  collectionName?: string;
  writingDirection?: 'auto' | 'ltr' | 'rtl';
}

export function renderDictionary(options: DictionaryOptions): string {
  const entries = options.entries;
  const primaryLocale = entries.find((entry) => entry.language && entry.language !== 'other')?.language;
  const groups = entries.reduce<Record<string, Entry[]>>((result, entry) => {
    let initial = firstGrapheme(entry.term.trim());
    try { initial = primaryLocale ? initial.toLocaleUpperCase(primaryLocale) : initial.toLocaleUpperCase(); } catch { initial = initial.toLocaleUpperCase(); }
    initial = initial || '#';
    (result[initial] ??= []).push(entry);
    return result;
  }, {});
  let collator: Intl.Collator;
  try { collator = new Intl.Collator(primaryLocale, { sensitivity: 'base', numeric: true }); }
  catch { collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true }); }
  const letters = Object.keys(groups).sort(collator.compare);
  const rows = letters.map((letter) =>
    '<div class="letter-group"><div class="letter-marker"><span>' + escapeHtml(letter) + '</span><i></i></div>' +
    groups[letter].map((entry) =>
      '<article class="dictionary-row">' +
        '<button class="dictionary-main" data-action="open-entry" data-id="' + escapeHtml(entry.id) + '">' +
          '<strong><bdi class="lexical-text" dir="' + (options.writingDirection ?? 'auto') + '">' + escapeHtml(entry.term) + '</bdi></strong>' +
          '<span class="entry-meta">' +
            (entry.pronunciation ? '<bdi class="lexical-text" dir="' + (options.writingDirection ?? 'auto') + '">' + escapeHtml(entry.pronunciation) + '</bdi> <b>·</b> ' : '') +
            escapeHtml(labelForPartOfSpeech(entry.partOfSpeech)) + ' <b>·</b> <bdi dir="ltr">' + escapeHtml(entry.language) + '</bdi>' +
          '</span>' +
          '<span class="entry-preview"><bdi class="lexical-text" dir="' + (options.writingDirection ?? 'auto') + '">' + escapeHtml(entry.definitions[0]?.text ?? '') + '</bdi></span>' +
        '</button>' +
        '<button class="icon-button favourite-button ' + (entry.favourite ? 'is-active' : '') + '" data-action="toggle-favourite" data-id="' + escapeHtml(entry.id) + '" aria-label="' + (entry.favourite ? 'Remove from favourites' : 'Add to favourites') + '">' + icon('heart', 18) + '</button>' +
      '</article>',
    ).join('') + '</div>',
  ).join('');
  return '<section class="page-view dictionary-view">' +
    '<div class="page-intro"><div><button class="back-link" data-action="nav" data-view="library">' + icon('back', 16) + ' Dictionary home</button><span class="eyebrow">WORD SEARCH</span><h1>' + escapeHtml(options.collectionName || 'All words') + '<span class="accent-dot">.</span></h1><p>' + (options.collectionName ? 'Entries in this dictionary.' : 'A searchable view of words saved inside your dictionaries.') + '</p></div></div>' +
    '<div class="dictionary-toolbar">' +
      '<label class="search-field search-field--wide">' + icon('search', 19) + '<input data-focus="dictionary-search" data-search-input="true" type="search" placeholder="Search words, meanings, and examples…" value="' + escapeHtml(options.query) + '" autocomplete="off" dir="auto"><kbd>⌕</kbd></label>' +
      '<div class="select-field"><span>PART OF SPEECH</span>' +
      renderCustomSelect({ id: 'words-pos-filter', label: 'Filter by part of speech', value: options.partOfSpeech, attributes: 'data-filter-pos="true"', options: [
        { value: 'all', label: 'All parts of speech' }, { value: 'noun', label: 'Nouns' }, { value: 'verb', label: 'Verbs' },
        { value: 'adjective', label: 'Adjectives' }, { value: 'adverb', label: 'Adverbs' }, { value: 'pronoun', label: 'Pronouns' },
        { value: 'preposition', label: 'Prepositions' }, { value: 'conjunction', label: 'Conjunctions' },
        { value: 'interjection', label: 'Interjections' }, { value: 'phrase', label: 'Phrases' },
        { value: 'other', label: 'Other' }, { value: 'unspecified', label: 'Not specified' },
      ] }) + '</div>' +
      '<button class="filter-chip ' + (options.favouritesOnly ? 'is-active' : '') + '" data-action="toggle-favourites-filter">' + icon('heart', 16) + ' Favourites</button>' +
    '</div>' +
    '<div class="results-line"><span>' + entries.length + ' ' + (entries.length === 1 ? 'word' : 'words') + '</span><span>ALPHABETICAL INDEX</span></div>' +
    (entries.length ? '<div class="dictionary-index">' + rows + '</div>' :
      '<div class="empty-panel dictionary-empty-state">' +
        '<span class="empty-symbol">' + icon('book', 25) + '</span>' +
        '<h2>' + (options.query.trim() ? 'No matching words' : options.favouritesOnly ? 'No favourites yet' : options.partOfSpeech !== 'all' ? 'No words in this category' : 'Your word list is empty') + '</h2>' +
        '<p>' + (options.query.trim() ? 'Try a different search or clear the current filters.' : options.favouritesOnly ? 'Mark a word as a favourite and it will appear here.' : options.partOfSpeech !== 'all' ? 'No saved word currently uses this grammatical category.' : 'Add your first word to begin building your personal reference.') + '</p>' +
        (options.query.trim() || options.favouritesOnly || options.partOfSpeech !== 'all'
          ? '<button class="button button--quiet" data-action="clear-search">Clear filters</button>'
          : '<p class="empty-state-note">Open a dictionary to add its first word.</p>') +
      '</div>') +
  '</section>';
}
