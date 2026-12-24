import type { Collection, DictionaryFormat, Entry, RelationGroupKey, WritingDirection } from '../../domain/types';
import { escapeHtml, labelForPartOfSpeech } from '../../domain/format';
import { icon } from '../components/icons';
import { renderEntry } from './entry';

const colourClass: Record<string, string> = {
  rose: 'collection-card--rose',
  gold: 'collection-card--gold',
  sage: 'collection-card--sage',
  blue: 'collection-card--blue',
};

function formatOf(collection: Collection): DictionaryFormat {
  return collection.format === 'monograph' ? 'monograph' : 'compendium';
}

function formatLabel(format: DictionaryFormat): string {
  return format === 'monograph' ? 'Deep Study' : 'Quick Reference';
}

function renderDictionaryList(collections: Collection[], entries: Entry[], writingDirection: WritingDirection): string {
  const meaningCount = entries.reduce((total, entry) => total + entry.definitions.length, 0);
  const favouriteCount = entries.filter((entry) => entry.favourite).length;
  const cards = collections.map((collection, index) => {
    const count = collection.entryIds.filter((id) => entries.some((entry) => entry.id === id)).length;
    const colour = colourClass[collection.colour] ?? 'collection-card--blue';
    const format = formatOf(collection);
    return '<article class="collection-card ' + colour + '">' +
      '<button class="collection-card__open" data-action="open-collection" data-id="' + escapeHtml(collection.id) + '">' +
        '<span class="collection-card__index">' + String(index + 1).padStart(2, '0') + ' / ' + formatLabel(format).toUpperCase() + '</span>' +
        '<strong><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(collection.name) + '</bdi></strong>' +
        (collection.description ? '<span class="collection-card__description"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(collection.description) + '</bdi></span>' : '') +
        '<span class="collection-card__count">' + count + ' ' + (count === 1 ? 'word' : 'words') + '</span>' +
        '<span class="collection-card__arrow">' + icon('arrow', 18) + '</span>' +
      '</button>' +
      '<button class="collection-card__edit" data-action="edit-collection" data-id="' + escapeHtml(collection.id) + '" aria-label="Edit ' + escapeHtml(collection.name) + '">' + icon('pencil', 16) + '</button>' +
    '</article>';
  }).join('');

  const emptyState = '<div class="empty-panel collection-empty home-empty-state">' +
    '<span class="empty-symbol">' + icon('book', 30) + '</span>' +
    '<span class="eyebrow">A PERSONAL REFERENCE, BUILT BY YOU</span>' +
    '<h2>Start with a dictionary.</h2>' +
    '<p>Choose a compact reference for everyday vocabulary or Deep Study for detailed meanings, usage, and word relationships. Your library stays empty until you add your own material.</p>' +
    '<button class="button button--accent" data-action="create-collection">' + icon('plus', 17) + ' Create your first dictionary</button>' +
  '</div>';

  return '<section class="page-view library-view home-view">' +
    '<header class="home-welcome"><div class="home-welcome__copy">' +
      '<span class="eyebrow">YOUR PERSONAL LEXICAL LIBRARY</span>' +
      '<h1>A home for <em>every word.</em></h1>' +
      '<p>Collect the words you encounter, understand their meanings, and build a reference that grows with your knowledge.</p>' +
    '</div><div class="home-welcome__aside" aria-label="Your library overview"><span>YOUR LIBRARY</span><strong>' + entries.length.toLocaleString('en-CA') + '</strong><small>' + (entries.length === 1 ? 'word saved' : 'words saved') + '</small></div></header>' +
    '<section class="home-statistics" aria-label="Library statistics">' +
      '<article class="home-stat"><span>DICTIONARIES</span><strong>' + collections.length.toLocaleString('en-CA') + '</strong><small>Separate collections</small></article>' +
      '<article class="home-stat"><span>MEANINGS</span><strong>' + meaningCount.toLocaleString('en-CA') + '</strong><small>Recorded senses</small></article>' +
      '<article class="home-stat"><span>FAVOURITES</span><strong>' + favouriteCount.toLocaleString('en-CA') + '</strong><small>Words worth revisiting</small></article>' +
    '</section>' +
    '<section class="home-section"><div class="home-section-heading"><div><span class="eyebrow">YOUR COLLECTIONS</span><h2>Your dictionaries</h2><p>Each dictionary has its own editorial format and word list.</p></div>' +
      '<button class="button button--accent" data-action="create-collection">' + icon('plus', 17) + ' New dictionary</button></div>' +
      (collections.length ? '<div class="collections-grid">' + cards + '</div>' : emptyState) +
    '</section>' +
    '<section class="home-principle"><span class="home-principle__mark">' + icon('check-circle', 21) + '</span><div><strong>Built for understanding, not just collecting.</strong><p>A good lexical record keeps each meaning precise, uses natural examples, and treats related words with the nuance they deserve.</p></div></section>' +
  '</section>';
}

function renderCollectionDetail(collection: Collection, entries: Entry[], writingDirection: WritingDirection): string {
  const format = formatOf(collection);
  const cards = entries.map((entry, index) => {
    const senses = entry.definitions.length;
    const relationCount = entry.definitions.reduce((total, definition) =>
      total + definition.synonyms.length + definition.antonyms.length
      + (definition.phrasalVerbs?.length ?? 0) + (definition.expressions?.length ?? 0)
      + (definition.collocations?.length ?? 0) + (definition.wordFamily?.length ?? 0), 0);
    const meta = format === 'monograph'
      ? senses + ' ' + (senses === 1 ? 'meaning' : 'meanings') + ' · ' + relationCount + ' related items'
      : entry.definitions[0]?.text ?? '';
    return '<article class="dictionary-row collection-entry-row">' +
      '<button class="dictionary-main" data-action="open-entry" data-id="' + escapeHtml(entry.id) + '">' +
        '<span class="collection-entry-index">' + String(index + 1).padStart(2, '0') + '</span>' +
        '<strong><bdi class="lexical-text" lang="' + escapeHtml(entry.language) + '" dir="' + writingDirection + '">' + escapeHtml(entry.term) + '</bdi></strong>' +
        '<span class="entry-meta">' + escapeHtml(entry.language) + ' · ' + escapeHtml(labelForPartOfSpeech(entry.partOfSpeech)) + '</span>' +
        '<span class="entry-preview lexical-text">' + escapeHtml(meta) + '</span>' +
      '</button>' +
      '<button class="icon-button favourite-button ' + (entry.favourite ? 'is-active' : '') + '" data-action="toggle-favourite" data-id="' + escapeHtml(entry.id) + '" aria-label="' + (entry.favourite ? 'Remove from favourites' : 'Add to favourites') + '">' + icon('heart', 18) + '</button>' +
      '<details class="entry-row-menu"><summary class="icon-button" aria-label="Word actions">' + icon('more-vertical', 18) + '</summary><div class="entry-row-menu__panel"><button type="button" data-action="delete-entry" data-id="' + escapeHtml(entry.id) + '">' + icon('trash', 15) + ' Delete word</button></div></details>' +
    '</article>';
  }).join('');

  return '<section class="page-view collection-detail-view">' +
    '<div class="collection-detail-toolbar"><button class="back-link" data-action="back-to-collections">' + icon('arrow-left', 17) + ' All dictionaries</button>' +
      '<details class="collection-detail-menu"><summary class="icon-button" aria-label="Dictionary actions">' + icon('more-vertical', 18) + '</summary>' +
        '<div class="collection-detail-menu__panel"><button type="button" data-action="edit-collection" data-id="' + escapeHtml(collection.id) + '">' + icon('pencil', 15) + ' Edit dictionary</button>' +
          '<button type="button" data-action="delete-collection" data-id="' + escapeHtml(collection.id) + '" class="is-danger">' + icon('trash', 15) + ' Delete dictionary</button></div></details></div>' +
    '<header class="collection-detail-heading"><span class="eyebrow">' + formatLabel(format).toUpperCase() + ' DICTIONARY</span>' +
      '<h1>' + escapeHtml(collection.name) + '<span class="accent-dot">.</span></h1>' +
      (collection.description ? '<p>' + escapeHtml(collection.description) + '</p>' : '<p>' + (format === 'monograph' ? 'A detailed study of words and their relationships.' : 'A concise reference for meanings and essential relationships.') + '</p>') +
      '<div class="collection-detail-meta"><span>' + entries.length + ' ' + (entries.length === 1 ? 'entry' : 'entries') + '</span><span>' + (format === 'monograph' ? 'In-depth lexical study' : 'Concise lexical reference') + '</span></div></header>' +
    '<div class="collection-entry-heading"><div><span class="eyebrow">YOUR WORDS</span><h2>Dictionary entries</h2></div><button class="button button--accent" data-action="new-entry">' + icon('plus', 17) + ' Add a word</button></div>' +
    (entries.length ? '<div class="dictionary-index collection-entry-list">' + cards + '</div>' :
      '<div class="empty-panel collection-detail-empty"><span class="empty-symbol">' + icon('book', 25) + '</span><h2>No words yet</h2><p>Add the first word to this dictionary. Its editor will use the ' + formatLabel(format) + ' format.</p><button class="button button--accent" data-action="new-entry">' + icon('plus', 17) + ' Add the first word</button></div>') +
  '</section>';
}

export function renderLibrary(
  collections: Collection[],
  entries: Entry[],
  writingDirection: WritingDirection = 'auto',
  selectedCollectionId?: string,
  selectedEntryId?: string,
  activeRelationGroup?: RelationGroupKey,
): string {
  const collection = selectedCollectionId ? collections.find((item) => item.id === selectedCollectionId) : undefined;
  if (collection) {
    if (selectedEntryId) {
      const entry = entries.find((item) => item.id === selectedEntryId);
      if (entry) return renderEntry(entry, writingDirection, {
        format: formatOf(collection),
        backAction: 'library-entry-back',
        backLabel: collection.name,
        activeRelationGroup,
      });
    }
    const scopedEntries = entries.filter((entry) => collection.entryIds.includes(entry.id))
      .sort((a, b) => a.term.localeCompare(b.term, 'en-CA', { sensitivity: 'base' }));
    return renderCollectionDetail(collection, scopedEntries, writingDirection);
  }
  return renderDictionaryList(collections, entries, writingDirection);
}
