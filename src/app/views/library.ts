import type { Collection, Entry } from '../../domain/types';
import { escapeHtml } from '../../domain/format';
import { icon } from '../components/icons';

const colourClass: Record<string, string> = {
  rose: 'collection-card--rose',
  gold: 'collection-card--gold',
  sage: 'collection-card--sage',
  blue: 'collection-card--blue',
};

export function renderLibrary(collections: Collection[], entries: Entry[], writingDirection: 'auto' | 'ltr' | 'rtl' = 'auto'): string {
  const cards = collections.map((collection, index) => {
    const count = collection.entryIds.filter((id) => entries.some((entry) => entry.id === id)).length;
    const colour = colourClass[collection.colour] ?? 'collection-card--rose';
    return '<article class="collection-card ' + colour + '">' +
      '<button class="collection-card__open" data-action="open-collection" data-id="' + escapeHtml(collection.id) + '">' +
        '<span class="collection-card__index">' + String(index + 1).padStart(2, '0') + ' / DICTIONARY</span>' +
        '<strong><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(collection.name) + '</bdi></strong>' +
        (collection.description ? '<span class="collection-card__description"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(collection.description) + '</bdi></span>' : '') +
        '<span class="collection-card__count">' + count + ' ' + (count === 1 ? 'entry' : 'entries') + '</span>' +
        '<span class="collection-card__arrow">' + icon('arrow', 18) + '</span>' +
      '</button>' +
      '<button class="collection-card__edit" data-action="edit-collection" data-id="' + escapeHtml(collection.id) + '" aria-label="Editar ' + escapeHtml(collection.name) + '">' + icon('pencil', 16) + '</button>' +
    '</article>';
  }).join('');

  return '<section class="page-view library-view">' +
    '<header class="collections-heading">' +
      '<div><span class="eyebrow">LEXORA · PERSONAL LEXICAL LIBRARY</span><h1>Your dictionaries<span class="accent-dot">.</span></h1></div>' +
      '<button class="button button--accent" data-action="create-collection">' + icon('plus', 18) + ' New dictionary</button>' +
    '</header>' +
    (collections.length
      ? '<div class="collections-grid">' + cards + '</div>'
      : '<div class="empty-panel collection-empty"><span class="empty-symbol">✧</span><h2>Your library starts here.</h2><p>Create your first dictionary and organize words by topic, part of speech, language, or any structure that works for you.</p><button class="button button--accent" data-action="create-collection">' + icon('plus', 17) + ' Create your first dictionary</button></div>') +
  '</section>';
}
