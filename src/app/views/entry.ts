import type {
  DictionaryDisplaySettings, DictionaryFormat, Entry, LexicalRelation, PartOfSpeechOption, RelationGroupKey, WritingDirection,
} from '../../domain/types';
import { displayLanguageName, escapeHtml, firstGrapheme, labelForPartOfSpeech } from '../../domain/format';
import { normaliseDictionaryDisplay } from '../../domain/defaults';
import { sortRelations } from '../../domain/relation-pages';
import { icon } from '../components/icons';

interface EntryRenderOptions {
  format?: DictionaryFormat;
  backAction?: string;
  backLabel?: string;
  backView?: string;
  activeRelationGroup?: RelationGroupKey;
  partOfSpeechOptions?: readonly PartOfSpeechOption[];
  display?: DictionaryDisplaySettings;
}

function dictionaryPresentationStyle(value?: DictionaryDisplaySettings): string {
  const display = normaliseDictionaryDisplay(value);
  const font = display.font === 'serif' ? 'var(--unicode-serif)' : display.font === 'mono' ? 'var(--unicode-mono)' : 'var(--unicode-sans)';
  return '--reading-scale:1;--lexical-font:' + font + ';--lexical-line-height:1.65;'
    + '--dictionary-heading-scale:' + display.headingScale + ';'
    + '--dictionary-meaning-scale:' + display.meaningScale + ';'
    + '--dictionary-example-scale:' + display.exampleScale + ';'
    + '--dictionary-relation-scale:' + display.relationScale + ';';
}

const GROUPS: Array<{ key: RelationGroupKey; label: string; description: string }> = [
  { key: 'synonyms', label: 'Synonyms', description: 'Similar meanings' },
  { key: 'antonyms', label: 'Antonyms', description: 'Opposite meanings' },
  { key: 'phrasalVerbs', label: 'Phrasal verbs', description: 'Verb + particle combinations' },
  { key: 'expressions', label: 'Expressions', description: 'Idioms and fixed expressions' },
  { key: 'collocations', label: 'Collocations', description: 'Natural word combinations' },
  { key: 'wordFamily', label: 'Word family', description: 'Related forms and derivatives' },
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

function renderRelationDeck(entry: Entry, meaningIndex: number, direction: WritingDirection): string {
  const meaning = entry.definitions[meaningIndex];
  const groups = GROUPS.map((group) => ({
    ...group,
    items: sortRelations(meaning[group.key] ?? [], entry.language),
  })).filter((group) => group.items.length > 0);

  if (!groups.length) {
    return '<div class="relation-deck-empty"><span>Relationship index</span><p>No related items have been added to this meaning yet.</p></div>';
  }

  const cards = groups.map((group) => {
    const previews = group.items.slice(0, 3).map((item) =>
      '<span class="relation-preview-term"><bdi class="lexical-text" dir="' + direction + '">' + escapeHtml(item.term) + '</bdi></span>',
    ).join('');
    const remaining = group.items.length - Math.min(3, group.items.length);
    return '<article class="relation-group-card">' +
      '<div class="relation-group-card__heading"><div><h3>' + group.label + '</h3><p>' + group.description + '</p></div>' +
        '<span class="relation-group-card__count">' + group.items.length + '</span></div>' +
      '<div class="relation-group-card__preview">' + previews + (remaining > 0 ? '<span class="relation-preview-more">+' + remaining + ' more</span>' : '') + '</div>' +
      '<button class="relation-group-card__open" type="button" data-action="open-relation-browser" data-entry-id="' + escapeHtml(entry.id) +
        '" data-meaning-index="' + meaningIndex + '" data-kind="' + group.key + '">' +
        'Browse ' + group.items.length + ' ' + group.label.toLowerCase() + ' ' + icon('arrow', 15) +
      '</button>' +
    '</article>';
  }).join('');

  return '<section class="relation-deck">' +
    '<div class="relation-deck__heading"><div><span class="eyebrow">RELATIONSHIP INDEX</span><h3>Explore this meaning</h3>' +
      '<p>Choose a category to browse its entries alphabetically.</p></div></div>' +
    '<div class="relation-group-grid">' + cards + '</div>' +
    '</section>';
}

function renderMeaning(
  entry: Entry,
  definitionIndex: number,
  format: DictionaryFormat,
  direction: WritingDirection,
): string {
  const definition = entry.definitions[definitionIndex];
  if (format === 'monograph') {
    return '<section class="meaning-block meaning-block--monograph">' +
      '<div class="meaning-heading"><span class="meaning-number">' + String(definitionIndex + 1).padStart(2, '0') + '</span><div class="meaning-heading__copy"><span class="eyebrow">DEFINITION · SENSE ' + (definitionIndex + 1) + '</span><h2><bdi class="lexical-text" dir="' + direction + '">' + escapeHtml(definition.text) + '</bdi></h2></div></div>' +
      (definition.register ? '<div class="meaning-register"><span class="eyebrow">REGISTER</span><span class="soft-chip">' + escapeHtml(definition.register) + '</span></div>' : '') +
      (definition.context ? '<div class="meaning-context"><span class="eyebrow">USAGE CONTEXT</span><p><bdi class="lexical-text" dir="' + direction + '">' + escapeHtml(definition.context) + '</bdi></p></div>' : '') +
      renderExamples(definition.examples, direction) +
      renderRelationDeck(entry, definitionIndex, direction) +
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
    renderMeaning(displayEntry, index, format, writingDirection),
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
    '<article class="reader-page" style="' + dictionaryPresentationStyle(options.display) + '" data-dictionary-contrast="' + (options.display?.highContrast ? 'high' : 'normal') + '">' +
      '<div class="reader-entry-kicker"><span>' + headerLabel + '</span><span>' + escapeHtml(displayLanguageName(entry.language)) + '</span></div>' +
      '<header class="reader-entry-head"><div class="reader-letter"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(firstGrapheme(entry.term)) + '</bdi></div>' +
      '<h1><bdi class="lexical-text" lang="' + escapeHtml(entry.language) + '" dir="' + writingDirection + '">' + escapeHtml(entry.term) + '</bdi></h1>' +
      '<div class="reader-pronunciation">' +
        (entry.pronunciation ? '<bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(entry.pronunciation) + '</bdi><i>·</i>' : '') +
        '<em>' + escapeHtml(labelForPartOfSpeech(entry.partOfSpeech, options.partOfSpeechOptions)) + '</em>' +
        (entry.register ? '<i>·</i><em>' + escapeHtml(entry.register) + '</em>' : '') +
      '</div></header>' +
      '<div class="reader-rule"></div><div class="reader-meanings">' + meanings + '</div>' +
      (extras.length ? '<section class="reader-extras"><span class="eyebrow">ADDITIONAL FORMS</span><div class="extras-grid">' + extras.map((item) =>
        '<div class="extra-block"><h3>' + item[0] + '</h3><div>' + item[1].map((value) =>
          '<span class="soft-chip"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(value) + '</bdi></span>',
        ).join('') + '</div></div>',
      ).join('') + '</div></section>' : '') +
      (entry.notes ? '<section class="reader-notes"><span class="eyebrow">EDITORIAL NOTES</span><p><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(entry.notes) + '</bdi></p></section>' : '') +
      '<footer class="reader-footer"><span>DICTIONARY · PERSONAL LEXICAL LIBRARY</span><span>UPDATED ' + escapeHtml(new Date(entry.updatedAt).toLocaleDateString('en-CA')) + '</span></footer>' +
    '</article></section>';
}
