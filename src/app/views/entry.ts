import type {
  DictionaryFormat, Entry, LexicalRelation, RelationGroupKey, WritingDirection,
} from '../../domain/types';
import { escapeHtml, firstGrapheme, labelForPartOfSpeech } from '../../domain/format';
import { icon } from '../components/icons';

interface EntryRenderOptions {
  format?: DictionaryFormat;
  backAction?: string;
  backLabel?: string;
  backView?: string;
  activeRelationGroup?: RelationGroupKey;
}

const GROUPS: Array<{ key: RelationGroupKey; label: string }> = [
  { key: 'synonyms', label: 'Synonyms' },
  { key: 'antonyms', label: 'Antonyms' },
  { key: 'phrasalVerbs', label: 'Phrasal verbs' },
  { key: 'expressions', label: 'Expressions' },
  { key: 'collocations', label: 'Collocations' },
  { key: 'wordFamily', label: 'Word family' },
];

function relationList(items: LexicalRelation[], direction: WritingDirection): string {
  if (!items.length) return '<span class="muted-inline">Not recorded</span>';
  return '<div class="relation-list">' + items.map((item) =>
    '<span class="relation-item"><strong><bdi class="lexical-text" dir="' + direction + '">' + escapeHtml(item.term) + '</bdi></strong>' +
    (item.nuance ? '<small><bdi class="lexical-text" dir="' + direction + '">' + escapeHtml(item.nuance) + '</bdi></small>' : '') +
    '</span>',
  ).join('') + '</div>';
}

function renderExamples(examples: Entry['definitions'][number]['examples'], direction: WritingDirection): string {
  if (!examples.length) return '';
  return '<div class="detail-section"><h3>EXAMPLES IN CONTEXT</h3><div class="examples-list">' + examples.map((example) =>
    '<blockquote><p><bdi class="lexical-text" dir="' + direction + '">' + escapeHtml(example.text) + '</bdi></p>' +
    (example.translation ? '<small><bdi class="lexical-text" dir="' + direction + '">' + escapeHtml(example.translation) + '</bdi></small>' : '') +
    (example.context ? '<small class="example-context"><bdi class="lexical-text" dir="' + direction + '">' + escapeHtml(example.context) + '</bdi></small>' : '') +
    '</blockquote>',
  ).join('') + '</div></div>';
}

function renderRelationDeck(
  entry: Entry,
  meaningIndex: number,
  activeRelationGroup: RelationGroupKey | undefined,
  direction: WritingDirection,
): string {
  const meaning = entry.definitions[meaningIndex];
  const groups = GROUPS.map((group) => ({ ...group, items: meaning[group.key] ?? [] }))
    .filter((group) => group.items.length > 0);
  if (!groups.length) {
    return '<div class="relation-deck-empty"><span>Related terms</span><p>No related items have been added to this meaning yet.</p></div>';
  }
  const active = groups.find((group) => group.key === activeRelationGroup) ?? groups[0];
  const tabs = groups.map((group) =>
    '<button class="relation-tab ' + (group.key === active.key ? 'is-active' : '') + '" type="button" data-action="select-relation-group" data-kind="' + group.key + '">' +
      group.label + '<span>' + group.items.length + '</span></button>',
  ).join('');
  const pages = active.items.map((item, index) =>
    '<button class="relation-page" type="button" data-action="open-relation" data-entry-id="' + escapeHtml(entry.id) +
      '" data-meaning-index="' + meaningIndex + '" data-kind="' + active.key + '" data-relation-index="' + index + '">' +
      '<span class="relation-page__number">PAGE ' + String(index + 1).padStart(2, '0') + ' / ' + String(active.items.length).padStart(2, '0') + '</span>' +
      '<strong><bdi class="lexical-text" dir="' + direction + '">' + escapeHtml(item.term) + '</bdi></strong>' +
      (item.nuance ? '<span class="relation-page__nuance">' + escapeHtml(item.nuance) + '</span>' : '') +
      (item.definition ? '<p>' + escapeHtml(item.definition) + '</p>' : '<p>Open this item to explore its definition and examples.</p>') +
      '<span class="relation-page__open">Open details ' + icon('arrow-up-right', 15) + '</span>' +
    '</button>',
  ).join('');
  return '<section class="relation-deck">' +
    '<div class="relation-deck__heading"><div><span class="eyebrow">RELATIONSHIP INDEX</span><h3>Explore this meaning</h3></div><span class="relation-deck__count">' + active.items.length + ' pages</span></div>' +
    '<nav class="relation-tabs" aria-label="Relationship categories">' + tabs + '</nav>' +
    '<div class="relation-pages" aria-label="' + active.label + ', swipe horizontally to browse">' + pages + '</div>' +
    (active.items.length > 1 ? '<p class="relation-swipe-hint">Swipe sideways to browse the pages <span aria-hidden="true">→</span></p>' : '') +
    '</section>';
}

function renderMeaning(
  entry: Entry,
  definitionIndex: number,
  format: DictionaryFormat,
  direction: WritingDirection,
  activeRelationGroup?: RelationGroupKey,
): string {
  const definition = entry.definitions[definitionIndex];
  if (format === 'monograph') {
    return '<section class="meaning-block meaning-block--monograph">' +
      '<div class="meaning-heading"><span class="meaning-number">' + String(definitionIndex + 1).padStart(2, '0') + '</span><h2><bdi class="lexical-text" dir="' + direction + '">' + escapeHtml(definition.text) + '</bdi></h2></div>' +
      (definition.context ? '<p class="meaning-context"><bdi class="lexical-text" dir="' + direction + '">' + escapeHtml(definition.context) + '</bdi></p>' : '') +
      renderExamples(definition.examples, direction) +
      renderRelationDeck(entry, definitionIndex, activeRelationGroup, direction) +
    '</section>';
  }

  return '<section class="meaning-block meaning-block--compendium">' +
    '<div class="meaning-heading"><span class="meaning-number">' + String(definitionIndex + 1).padStart(2, '0') + '</span><h2><bdi class="lexical-text" dir="' + direction + '">' + escapeHtml(definition.text) + '</bdi></h2></div>' +
    renderExamples(definition.examples, direction) +
    '<div class="relations-grid">' +
      '<div class="detail-section"><h3>SYNONYMS</h3>' + relationList(definition.synonyms, direction) + '</div>' +
      '<div class="detail-section"><h3>ANTONYMS</h3>' + relationList(definition.antonyms, direction) + '</div>' +
    '</div>' +
  '</section>';
}

export function renderEntry(
  entry: Entry,
  writingDirection: WritingDirection = 'auto',
  options: EntryRenderOptions = {},
): string {
  const format = options.format === 'monograph' ? 'monograph' : 'compendium';
  const displayEntry: Entry = format === 'monograph' ? {
    ...entry,
    definitions: entry.definitions.map((definition, index) => index === 0 ? {
      ...definition,
      expressions: definition.expressions?.length ? definition.expressions : entry.phrases.map((term) => ({ term })),
      collocations: definition.collocations?.length ? definition.collocations : entry.collocations.map((term) => ({ term })),
      wordFamily: definition.wordFamily?.length ? definition.wordFamily : entry.wordFamily.map((term) => ({ term })),
    } : definition),
  } : entry;
  const meanings = displayEntry.definitions.map((_, index) =>
    renderMeaning(displayEntry, index, format, writingDirection, options.activeRelationGroup),
  ).join('');
  const backAction = options.backAction ?? 'nav';
  const backLabel = options.backLabel ?? 'Word search';
  const backView = options.backView ?? 'dictionary';
  const backAttributes = backAction === 'nav' ? ' data-view="' + backView + '"' : '';

  const legacyExtras: Array<[string, string[]]> = [
    ['Inflections', entry.inflections],
    ['Collocations', entry.collocations],
    ['Related expressions', entry.phrases],
    ['Word family', entry.wordFamily],
  ];
  const extras = format === 'compendium' ? legacyExtras.filter((item) => item[1].length > 0) : [];
  const headerLabel = format === 'monograph' ? 'DEEP STUDY' : 'QUICK REFERENCE';

  return '<section class="page-view reader-view reader-view--' + format + '">' +
    '<div class="reader-toolbar"><button class="back-link" data-action="' + backAction + '"' + backAttributes + '>' + icon('back', 18) + ' ' + escapeHtml(backLabel) + '</button><div>' +
      '<button class="icon-button ' + (entry.favourite ? 'is-active' : '') + '" data-action="toggle-favourite" data-id="' + escapeHtml(entry.id) + '" aria-label="Toggle favourite">' + icon('heart', 19) + '</button>' +
      '<button class="icon-button" data-action="edit-entry" data-id="' + escapeHtml(entry.id) + '" aria-label="Edit entry">' + icon('pencil', 18) + '</button>' +
      '<button class="icon-button" data-action="delete-entry" data-id="' + escapeHtml(entry.id) + '" aria-label="Delete entry">' + icon('trash', 18) + '</button>' +
    '</div></div>' +
    '<article class="reader-page">' +
      '<div class="reader-entry-kicker"><span>' + headerLabel + '</span><bdi dir="ltr">' + escapeHtml(entry.language) + '</bdi></div>' +
      '<header class="reader-entry-head"><div class="reader-letter"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(firstGrapheme(entry.term)) + '</bdi></div>' +
      '<h1><bdi class="lexical-text" lang="' + escapeHtml(entry.language) + '" dir="' + writingDirection + '">' + escapeHtml(entry.term) + '</bdi></h1>' +
      '<div class="reader-pronunciation"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(entry.pronunciation || 'Pronunciation not recorded') + '</bdi><i>·</i><em>' + escapeHtml(labelForPartOfSpeech(entry.partOfSpeech)) + '</em></div></header>' +
      '<div class="reader-rule"></div><div class="reader-meanings">' + meanings + '</div>' +
      (extras.length ? '<section class="reader-extras"><span class="eyebrow">ADDITIONAL FORMS</span><div class="extras-grid">' + extras.map((item) =>
        '<div class="extra-block"><h3>' + item[0] + '</h3><div>' + item[1].map((value) =>
          '<span class="soft-chip"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(value) + '</bdi></span>',
        ).join('') + '</div></div>',
      ).join('') + '</div></section>' : '') +
      (entry.notes && format === 'compendium' ? '<section class="reader-notes"><span class="eyebrow">NOTES</span><p><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(entry.notes) + '</bdi></p></section>' : '') +
      '<footer class="reader-footer"><span>LEXORA · PERSONAL LEXICAL LIBRARY</span><span>UPDATED ' + escapeHtml(new Date(entry.updatedAt).toLocaleDateString('en-CA')) + '</span></footer>' +
    '</article></section>';
}
