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
    '<details class="relation-editor-item__details"' + (relation.definition || relation.examples?.length || relation.senses?.length || relation.register || relation.region || relation.notes ? ' open' : '') + '><summary>Full lexical record</summary>' +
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
    '<label class="form-field"><span>EXAMPLES <small>OPTIONAL · ONE PER LINE</small></span><textarea dir="' + direction + '" name="meaning-examples" rows="2" placeholder="A natural example in context.">' + escapeHtml(examples) + '</textarea></label>' +
    '<div class="form-columns form-columns--relations">' +
      '<label class="form-field"><span>USAGE CONTEXT</span><input dir="' + direction + '" name="meaning-context" value="' + escapeHtml(definition.context ?? '') + '" placeholder="Where or when this sense is used"></label>' +
      '<label class="form-field"><span>REGISTER</span><input dir="' + direction + '" name="meaning-register" value="' + escapeHtml(definition.register ?? '') + '" placeholder="neutral, formal, colloquial…"></label>' +
    '</div>' +
    '<div class="relation-editor-groups">' + relationGroups.map((group) =>
      renderRelationGroup(group.key, group.label, group.description, definition[group.key] ?? [], index, direction, expanded === group.key),
    ).join('') + '</div>' +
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
      '<header class="editor-header"><div><span class="eyebrow">LEXORA · ' + (format === 'monograph' ? 'DEEP STUDY' : 'QUICK REFERENCE') + '</span><h2 id="editor-title">' + title + '</h2>' +
        '<p>' + (format === 'monograph' ? 'Create substantial lexical records. Details stay folded until you need them.' : 'Keep the essentials close: meaning, examples, synonyms, and antonyms.') + '</p></div>' +
        '<button class="icon-button" data-action="close-modal" type="button" aria-label="Close">' + icon('close', 21) + '</button></header>' +
      '<form data-form="entry" class="entry-form" novalidate>' +
        '<section class="form-section editor-identity-section">' +
          '<div class="form-section-heading"><span>01</span><div><h3>Word</h3><p>Start with the term and its language.</p></div></div>' +
          '<label class="form-field form-field--wide"><span>HEADWORD OR EXPRESSION <b>*</b></span><input dir="' + optionsValue.writingDirection + '" name="term" required maxlength="120" value="' + escapeHtml(draft.term) + '" placeholder="e.g. to die"></label>' +
          '<div class="form-columns form-columns--identity">' +
            '<label class="form-field"><span>LANGUAGE · BCP 47</span><input name="language" type="text" dir="ltr" list="lexora-editor-languages" maxlength="35" value="' + escapeHtml(draft.language) + '" placeholder="en-CA"><datalist id="lexora-editor-languages">' + options(languages, draft.language) + '</datalist></label>' +
            '<label class="form-field"><span>PART OF SPEECH</span><select name="partOfSpeech">' + options(parts, draft.partOfSpeech) + '</select></label>' +
          '</div>' +
          '<label class="form-field form-field--optional"><span>PRONUNCIATION <small>OPTIONAL</small></span><input dir="' + optionsValue.writingDirection + '" name="pronunciation" maxlength="160" value="' + escapeHtml(draft.pronunciation) + '" placeholder="/daɪ/"></label>' +
        '</section>' +
        '<section class="form-section">' +
          '<div class="form-section-heading"><span>02</span><div><h3>Meanings</h3><p>' + (format === 'monograph' ? 'Keep each meaning separate. Add large relationship groups without crowding this page.' : 'Keep each sense concise. Add synonyms and antonyms only when useful.') + '</p></div></div>' +
          '<div class="meaning-editor-list">' + meanings + '</div>' +
          '<button class="button button--quiet add-meaning-button" type="button" data-action="add-meaning">' + icon('plus', 16) + ' Add another meaning</button>' +
        '</section>' +
        '<details class="editor-organization-details"><summary>Organize this entry <span>' + optionsValue.collectionIds.length + ' selected</span></summary>' +
          '<div class="collection-assignment">' + groupChoices + '</div>' +
        '</details>' +
        '<footer class="editor-footer"><span><b>*</b> Required fields · Stored on this device only</span><div>' +
          '<button class="button button--quiet" type="button" data-action="close-modal">Cancel</button>' +
          '<button class="button button--accent" type="submit">' + icon('check', 17) + ' Save entry</button>' +
        '</div></footer>' +
      '</form>' +
    '</section>' +
  '</div>';
}
