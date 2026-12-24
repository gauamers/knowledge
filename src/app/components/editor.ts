import type {
  Collection, DictionaryFormat, Entry, EntryDraft, LexicalRelation, RelationGroupKey, RelationSense, WritingDirection,
} from '../../domain/types';
import { escapeHtml } from '../../domain/format';
import { icon } from './icons';

interface EditorOptions {
  draft: EntryDraft;
  existing?: Entry;
  collections: Collection[];
  collectionIds: string[];
  writingDirection: WritingDirection;
  format: DictionaryFormat;
  expandedRelationGroup?: RelationGroupKey;
}

const parts = [
  ['noun', 'Noun'], ['verb', 'Verb'], ['adjective', 'Adjective'], ['adverb', 'Adverb'],
  ['pronoun', 'Pronoun'], ['preposition', 'Preposition'], ['conjunction', 'Conjunction'],
  ['interjection', 'Interjection'], ['phrase', 'Phrase'], ['other', 'Other'],
];
const languages = [
  ['en-CA', 'English · Canada'], ['pt-BR', 'Portuguese · Brazil'], ['es-MX', 'Spanish · Mexico'],
  ['ru', 'Русский'], ['ar', 'العربية'], ['he', 'עברית'], ['hi', 'हिन्दी'], ['zh-Hans', '中文 · 简体'],
  ['zh-Hant', '中文 · 繁體'], ['ja', '日本語'], ['ko', '한국어'], ['el', 'Ελληνικά'], ['uk', 'Українська'],
];
const relationGroups: Array<{ key: RelationGroupKey; label: string; description: string }> = [
  { key: 'synonyms', label: 'Synonyms', description: 'Words with a similar meaning.' },
  { key: 'antonyms', label: 'Antonyms', description: 'Words with an opposite meaning.' },
  { key: 'phrasalVerbs', label: 'Phrasal verbs', description: 'Verb + particle combinations.' },
  { key: 'expressions', label: 'Expressions', description: 'Idioms and fixed expressions.' },
  { key: 'collocations', label: 'Collocations', description: 'Words that naturally occur together.' },
  { key: 'wordFamily', label: 'Word family', description: 'Related forms and derivatives.' },
];

function options(items: string[][], selected: string): string {
  return items.map(([value, label]) => '<option value="' + value + '"' + (value === selected ? ' selected' : '') + '>' + label + '</option>').join('');
}

function compactRelations(items: LexicalRelation[]): string {
  return items.map((item) => item.term + (item.nuance ? ' | ' + item.nuance : '')).join('\n');
}

function renderCompactMeaning(
  definition: EntryDraft['definitions'][number],
  index: number,
  total: number,
  direction: WritingDirection,
): string {
  const examples = definition.examples.map((item) => item.text + (item.translation ? ' | ' + item.translation : '')).join('\n');
  return '<section class="meaning-editor-card" data-meaning-card data-meaning-id="' + escapeHtml(definition.id) + '">' +
    '<div class="meaning-editor-heading"><span class="meaning-number">' + String(index + 1).padStart(2, '0') + '</span><strong>Meaning ' + (index + 1) + '</strong>' +
      (total > 1 ? '<button class="icon-button" type="button" data-action="remove-meaning" data-index="' + index + '" aria-label="Remove meaning">' + icon('trash', 16) + '</button>' : '') +
    '</div>' +
    '<label class="form-field"><span>DEFINITION <b>*</b></span><textarea dir="' + direction + '" name="meaning-text" required rows="2" placeholder="Write a concise, precise definition…">' + escapeHtml(definition.text) + '</textarea></label>' +
    '<label class="form-field"><span>EXAMPLES <small>OPTIONAL · ONE PER LINE</small></span><textarea dir="' + direction + '" name="meaning-examples" rows="2" placeholder="A natural example in context.">' + escapeHtml(examples) + '</textarea></label>' +
    '<div class="form-columns form-columns--relations">' +
      '<label class="form-field"><span>SYNONYMS <small>TERM | SHORT NUANCE</small></span><textarea dir="' + direction + '" name="meaning-synonyms" rows="2" placeholder="learn | acquire knowledge">' + escapeHtml(compactRelations(definition.synonyms)) + '</textarea></label>' +
      '<label class="form-field"><span>ANTONYMS <small>TERM | SHORT NUANCE</small></span><textarea dir="' + direction + '" name="meaning-antonyms" rows="2" placeholder="forget | lose what was learned">' + escapeHtml(compactRelations(definition.antonyms)) + '</textarea></label>' +
    '</div>' +
  '</section>';
}

function renderRelationSense(
  sense: RelationSense,
  kind: RelationGroupKey,
  meaningIndex: number,
  relationIndex: number,
  senseIndex: number,
  direction: WritingDirection,
): string {
  const examples = sense.examples.map((item) => item.text + (item.translation ? ' | ' + item.translation : '')).join('\n');
  return '<section class="relation-sense-editor" data-relation-sense data-sense-id="' + escapeHtml(sense.id) + '">' +
    '<div class="relation-sense-editor__header"><strong>Sense ' + (senseIndex + 1) + '</strong>' +
      '<button class="icon-button" type="button" data-action="remove-relation-sense" data-kind="' + kind + '" data-meaning-index="' + meaningIndex + '" data-relation-index="' + relationIndex + '" data-sense-index="' + senseIndex + '" aria-label="Remove sense">' + icon('trash', 14) + '</button></div>' +
    '<label class="form-field"><span>MEANING</span><textarea data-relation-sense-field="text" dir="' + direction + '" rows="2" placeholder="Another meaning of this expression…">' + escapeHtml(sense.text) + '</textarea></label>' +
    '<div class="form-columns form-columns--relations">' +
      '<label class="form-field"><span>REGISTER</span><input data-relation-sense-field="register" dir="' + direction + '" value="' + escapeHtml(sense.register ?? '') + '" placeholder="informal, literary…"></label>' +
      '<label class="form-field"><span>REGION</span><input data-relation-sense-field="region" dir="' + direction + '" value="' + escapeHtml(sense.region ?? '') + '" placeholder="Canada, chiefly British…"></label>' +
    '</div>' +
    '<label class="form-field"><span>EXAMPLES <small>ONE PER LINE · OPTIONAL TRANSLATION AFTER |</small></span><textarea data-relation-sense-field="examples" dir="' + direction + '" rows="2" placeholder="A natural example of this particular sense.">' + escapeHtml(examples) + '</textarea></label>' +
    '<label class="form-field"><span>NOTES</span><textarea data-relation-sense-field="notes" dir="' + direction + '" rows="2" placeholder="Distinctions, restrictions, or usage notes…">' + escapeHtml(sense.notes ?? '') + '</textarea></label>' +
  '</section>';
}

function renderRelationRow(
  relation: LexicalRelation,
  kind: RelationGroupKey,
  meaningIndex: number,
  relationIndex: number,
  direction: WritingDirection,
): string {
  const examples = (relation.examples ?? []).map((item) => item.text + (item.translation ? ' | ' + item.translation : '')).join('\n');
  const senses = relation.senses ?? [];
  return '<section class="relation-editor-item" data-relation-card data-relation-kind="' + kind + '">' +
    '<div class="relation-editor-item__top"><span>ITEM ' + String(relationIndex + 1).padStart(2, '0') + '</span>' +
      '<button class="icon-button" type="button" data-action="remove-relation" data-kind="' + kind + '" data-meaning-index="' + meaningIndex + '" data-relation-index="' + relationIndex + '" aria-label="Remove related item">' + icon('trash', 15) + '</button></div>' +
    '<label class="form-field"><span>WORD OR EXPRESSION <b>*</b></span><input data-relation-field="term" dir="' + direction + '" value="' + escapeHtml(relation.term) + '" placeholder="e.g. pass away"></label>' +
    '<label class="form-field"><span>SHORT NUANCE</span><input data-relation-field="nuance" dir="' + direction + '" value="' + escapeHtml(relation.nuance ?? '') + '" placeholder="A concise distinction or usage note"></label>' +
    '<details class="relation-editor-item__details"><summary>Full lexical record</summary>' +
      '<label class="form-field"><span>DEFINITION FOR THIS SENSE</span><textarea data-relation-field="definition" dir="' + direction + '" rows="3" placeholder="Explain the exact meaning relevant to the parent word…">' + escapeHtml(relation.definition ?? '') + '</textarea></label>' +
      '<div class="form-columns form-columns--relations">' +
        '<label class="form-field"><span>REGISTER</span><input data-relation-field="register" dir="' + direction + '" value="' + escapeHtml(relation.register ?? '') + '" placeholder="informal, literary, humorous…"></label>' +
        '<label class="form-field"><span>REGION / VARIETY</span><input data-relation-field="region" dir="' + direction + '" value="' + escapeHtml(relation.region ?? '') + '" placeholder="chiefly British, North American…"></label>' +
      '</div>' +
      '<label class="form-field"><span>PART OF SPEECH</span><select data-relation-field="partOfSpeech">' + options([['','Not specified'], ...parts], relation.partOfSpeech ?? '') + '</select></label>' +
      '<div class="form-columns form-columns--relations">' +
        '<label class="form-field"><span>PRONUNCIATION</span><input data-relation-field="pronunciation" dir="' + direction + '" value="' + escapeHtml(relation.pronunciation ?? '') + '" placeholder="/pɑːs əˈweɪ/"></label>' +
        '<label class="form-field"><span>LANGUAGE TAG</span><input data-relation-field="language" dir="ltr" value="' + escapeHtml(relation.language ?? '') + '" placeholder="en-CA, en-GB…"></label>' +
      '</div>' +
      '<label class="form-field"><span>USAGE LABELS <small>SEPARATE WITH COMMAS</small></span><input data-relation-field="usageLabels" dir="' + direction + '" value="' + escapeHtml((relation.usageLabels ?? []).join(', ')) + '" placeholder="euphemistic, figurative, slang"></label>' +
      '<label class="form-field"><span>GRAMMATICAL PATTERN</span><textarea data-relation-field="grammaticalPattern" dir="' + direction + '" rows="2" placeholder="e.g. die out; die out of a region; die out completely">' + escapeHtml(relation.grammaticalPattern ?? '') + '</textarea></label>' +
      '<label class="form-field"><span>EXAMPLES <small>ONE PER LINE · OPTIONAL TRANSLATION AFTER |</small></span><textarea data-relation-field="examples" dir="' + direction + '" rows="3" placeholder="A natural example that demonstrates this sense.">' + escapeHtml(examples) + '</textarea></label>' +
      '<label class="form-field"><span>EDITORIAL NOTES</span><textarea data-relation-field="notes" dir="' + direction + '" rows="2" placeholder="Nuance, contrast with similar expressions, cautions…">' + escapeHtml(relation.notes ?? '') + '</textarea></label>' +
      '<details class="relation-senses-editor"' + (senses.length ? ' open' : '') + '><summary>Additional senses <span>' + senses.length + '</span></summary>' +
        '<div class="relation-senses-editor__body">' +
          (senses.length ? senses.map((sense, index) => renderRelationSense(sense, kind, meaningIndex, relationIndex, index, direction)).join('') : '<p class="relation-editor-group__empty">Add another sense when this expression has more than one relevant meaning.</p>') +
          '<button class="button button--quiet" type="button" data-action="add-relation-sense" data-kind="' + kind + '" data-meaning-index="' + meaningIndex + '" data-relation-index="' + relationIndex + '">' + icon('plus', 15) + ' Add another sense</button>' +
        '</div></details>' +
    '</details>' +
  '</section>';
}

function renderRelationGroup(
  kind: RelationGroupKey,
  label: string,
  description: string,
  items: LexicalRelation[],
  meaningIndex: number,
  direction: WritingDirection,
  expanded: boolean,
): string {
  return '<details class="relation-editor-group"' + (expanded ? ' open' : '') + '>' +
    '<summary><span class="relation-editor-group__title">' + label + '<small>' + description + '</small></span><span class="relation-editor-group__count">' + items.length + '</span></summary>' +
    '<div class="relation-editor-group__body">' +
      (items.length ? items.map((item, index) => renderRelationRow(item, kind, meaningIndex, index, direction)).join('') : '<p class="relation-editor-group__empty">No items added yet.</p>') +
      '<button class="button button--quiet relation-add-button" type="button" data-action="add-relation" data-kind="' + kind + '" data-meaning-index="' + meaningIndex + '">' + icon('plus', 15) + ' Add ' + label.toLowerCase().replace(/s$/, '') + '</button>' +
    '</div></details>';
}

function renderMonographMeaning(
  definition: EntryDraft['definitions'][number],
  index: number,
  total: number,
  direction: WritingDirection,
  expanded?: RelationGroupKey,
): string {
  const examples = definition.examples.map((item) => item.text + (item.translation ? ' | ' + item.translation : '')).join('\n');
  return '<section class="meaning-editor-card meaning-editor-card--monograph" data-meaning-card data-meaning-id="' + escapeHtml(definition.id) + '">' +
    '<div class="meaning-editor-heading"><span class="meaning-number">' + String(index + 1).padStart(2, '0') + '</span><strong>Meaning ' + (index + 1) + '</strong>' +
      (total > 1 ? '<button class="icon-button" type="button" data-action="remove-meaning" data-index="' + index + '" aria-label="Remove meaning">' + icon('trash', 16) + '</button>' : '') +
    '</div>' +
    '<label class="form-field"><span>DEFINITION <b>*</b></span><textarea dir="' + direction + '" name="meaning-text" required rows="2" placeholder="Explain this sense clearly…">' + escapeHtml(definition.text) + '</textarea></label>' +
    '<details class="meaning-optional-details"><summary>Examples & usage <span>' + definition.examples.length + '</span></summary>' +
      '<label class="form-field"><span>EXAMPLES <small>OPTIONAL · ONE PER LINE</small></span><textarea dir="' + direction + '" name="meaning-examples" rows="2" placeholder="A natural example in context.">' + escapeHtml(examples) + '</textarea></label>' +
      '<label class="form-field"><span>USAGE CONTEXT</span><input dir="' + direction + '" name="meaning-context" value="' + escapeHtml(definition.context ?? '') + '" placeholder="Where or when this sense is used"></label>' +
      '<label class="form-field"><span>REGISTER</span><input dir="' + direction + '" name="meaning-register" value="' + escapeHtml(definition.register ?? '') + '" placeholder="neutral, formal, colloquial…"></label>' +
    '</details>' +
    '<details class="editor-relation-library"' + (expanded ? ' open' : '') + '><summary><span>Relationships</span><small>Synonyms · antonyms · phrasal verbs · expressions and more</small><b>' +
      relationGroups.reduce((total, group) => total + (definition[group.key]?.length ?? 0), 0) + '</b></summary>' +
      '<div class="relation-editor-groups">' + relationGroups.map((group) =>
        renderRelationGroup(group.key, group.label, group.description, definition[group.key] ?? [], index, direction, expanded === group.key),
      ).join('') + '</div>' +
    '</details>' +
  '</section>';
}

export function renderEditor(optionsValue: EditorOptions): string {
  const draft = optionsValue.draft;
  const format = optionsValue.format;
  const title = optionsValue.existing ? 'Edit entry' : 'Add a word';
  const groupChoices = optionsValue.collections.length
    ? optionsValue.collections.map((collection) =>
        '<label class="collection-choice"><input type="checkbox" name="collectionIds" value="' + escapeHtml(collection.id) + '"' +
        (optionsValue.collectionIds.includes(collection.id) ? ' checked' : '') + '><span>' + escapeHtml(collection.name) + '</span></label>',
      ).join('')
    : '<p class="collection-assignment__empty">Create a dictionary first to organize this entry.</p>';
  const meanings = draft.definitions.map((item, index) => format === 'monograph'
    ? renderMonographMeaning(item, index, draft.definitions.length, optionsValue.writingDirection, optionsValue.expandedRelationGroup)
    : renderCompactMeaning(item, index, draft.definitions.length, optionsValue.writingDirection)).join('');

  return '<div class="modal-scrim" data-action="close-modal">' +
    '<section class="editor-dialog editor-dialog--' + format + '" role="dialog" aria-modal="true" aria-labelledby="editor-title" data-stop-close>' +
      '<header class="editor-header editor-header--app"><div><span class="eyebrow">' + (format === 'monograph' ? 'DEEP STUDY' : 'QUICK REFERENCE') + '</span><h2 id="editor-title">' + title + '</h2></div>' +
        '<div class="editor-header-actions">' +
          '<details class="editor-overflow-menu"><summary class="icon-button" aria-label="More editor actions">' + icon('more-vertical', 20) + '</summary>' +
            '<div class="editor-overflow-menu__panel" role="menu">' +
              '<button type="button" data-action="add-meaning" role="menuitem">' + icon('plus', 16) + ' Add another meaning</button>' +
              '<button type="button" data-action="open-editor-organization" role="menuitem">' + icon('layers', 16) + ' Organize this entry</button>' +
              '<button type="submit" form="lexora-entry-form" role="menuitem">' + icon('check', 16) + ' Save entry</button>' +
              '<button type="button" data-action="close-modal" role="menuitem">' + icon('back', 16) + ' Return to dictionary</button>' +
            '</div></details>' +
          '<button class="icon-button" data-action="close-modal" type="button" aria-label="Close editor">' + icon('close', 20) + '</button>' +
        '</div></header>' +
      '<form id="lexora-entry-form" data-form="entry" class="entry-form" novalidate>' +
        '<section class="form-section editor-identity-section">' +
          '<div class="editor-section-heading"><h3>Word</h3></div>' +
          '<label class="form-field form-field--wide"><span>WORD OR EXPRESSION <b>*</b></span><input class="editor-headword-input" dir="' + optionsValue.writingDirection + '" name="term" required maxlength="120" value="' + escapeHtml(draft.term) + '" placeholder="e.g. to die"></label>' +
          '<div class="form-columns form-columns--identity">' +
            '<label class="form-field"><span>LANGUAGE</span><input name="language" type="text" dir="ltr" list="lexora-editor-languages" maxlength="35" value="' + escapeHtml(draft.language) + '" placeholder="en-CA"><datalist id="lexora-editor-languages">' + options(languages, draft.language) + '</datalist></label>' +
            '<label class="form-field"><span>PART OF SPEECH</span><select name="partOfSpeech">' + options(parts, draft.partOfSpeech) + '</select></label>' +
          '</div>' +
          '<details class="word-optional-details"><summary>Pronunciation <span>' + (draft.pronunciation ? 'Added' : 'Optional') + '</span></summary>' +
            '<label class="form-field"><input dir="' + optionsValue.writingDirection + '" name="pronunciation" maxlength="160" value="' + escapeHtml(draft.pronunciation) + '" placeholder="/daɪ/"></label>' +
          '</details>' +
        '</section>' +
        '<section class="form-section editor-meanings-section">' +
          '<div class="editor-section-heading"><h3>Meanings</h3><span>' + draft.definitions.length + '</span></div>' +
          '<div class="meaning-editor-list">' + meanings + '</div>' +
        '</section>' +
        '<details class="editor-organization-details" id="editor-organization"><summary>Dictionary placement <span>' + optionsValue.collectionIds.length + ' selected</span></summary>' +
          '<div class="collection-assignment">' + groupChoices + '</div>' +
        '</details>' +
        '<footer class="editor-footer editor-footer--app">' +
          '<button class="button button--accent" type="submit">' + icon('check', 17) + ' Save entry</button>' +
        '</footer>' +
      '</form>' +
    '</section>' +
  '</div>';
}
