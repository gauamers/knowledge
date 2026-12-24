import type { Entry, PartOfSpeech } from '../../domain/types';
import { escapeHtml, firstGrapheme, labelForPartOfSpeech } from '../../domain/format';
import { icon } from '../components/icons';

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
  const select = (value: string, label: string, selected: string) =>
    '<option value="' + value + '"' + (selected === value ? ' selected' : '') + '>' + label + '</option>';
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
    '<div class="page-intro"><div><button class="back-link" data-action="nav" data-view="library">' + icon('back', 16) + ' Dictionary home</button><span class="eyebrow">WORD SEARCH</span><h1>' + escapeHtml(options.collectionName || 'All words') + '<span class="accent-dot">.</span></h1><p>' + (options.collectionName ? 'Entries in this dictionary.' : 'A searchable view of everything you have saved.') + '</p></div><button class="button button--accent" data-action="new-entry">' + icon('plus', 18) + ' New entry</button></div>' +
    '<div class="dictionary-toolbar">' +
      '<label class="search-field search-field--wide">' + icon('search', 19) + '<input data-focus="dictionary-search" data-search-input="true" type="search" placeholder="Search words, meanings, and examples…" value="' + escapeHtml(options.query) + '" autocomplete="off" dir="auto"><kbd>⌕</kbd></label>' +
      '<label class="select-field"><span>PART OF SPEECH</span><select data-filter-pos="true">' +
        select('all', 'All parts of speech', options.partOfSpeech) +
        select('noun', 'Nouns', options.partOfSpeech) +
        select('verb', 'Verbs', options.partOfSpeech) +
        select('adjective', 'Adjectives', options.partOfSpeech) +
        select('adverb', 'Adverbs', options.partOfSpeech) +
        select('pronoun', 'Pronouns', options.partOfSpeech) +
        select('preposition', 'Prepositions', options.partOfSpeech) +
        select('conjunction', 'Conjunctions', options.partOfSpeech) +
        select('interjection', 'Interjections', options.partOfSpeech) +
        select('phrase', 'Phrases', options.partOfSpeech) +
        select('other', 'Other', options.partOfSpeech) +
        select('unspecified', 'Not specified', options.partOfSpeech) +
      '</select></label>' +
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
          : '<button class="button button--accent" data-action="new-entry">' + icon('plus', 16) + ' Add your first word</button>') +
      '</div>') +
  '</section>';
}
