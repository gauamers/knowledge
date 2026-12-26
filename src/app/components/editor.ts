import type {
  Collection, DictionaryFormat, Entry, EntryDraft, LexicalRelation, PartOfSpeechOption, RelationGroupKey, RelationSense, WritingDirection,
} from '../../domain/types';
import { escapeHtml } from '../../domain/format';
import { icon } from './icons';
import { renderCustomSelect } from './custom-select';

interface EditorOptions {
  draft: EntryDraft;
  existing?: Entry;
  collections: Collection[];
  collectionIds: string[];
  requiredCollectionId?: string;
  writingDirection: WritingDirection;
  format: DictionaryFormat;
  currentPage: number;
  partOfSpeechOptions: readonly PartOfSpeechOption[];
  expandedRelationGroup?: RelationGroupKey;
}

const relationGroups: Array<{ key: RelationGroupKey; label: string; description: string }> = [
  { key: 'synonyms', label: 'Synonyms', description: 'Words with a similar meaning.' },
  { key: 'antonyms', label: 'Antonyms', description: 'Words with an opposite meaning.' },
  { key: 'phrasalVerbs', label: 'Phrasal verbs', description: 'Verb + particle combinations.' },
  { key: 'expressions', label: 'Expressions', description: 'Idioms and fixed expressions.' },
  { key: 'collocations', label: 'Collocations', description: 'Words that naturally occur together.' },
  { key: 'wordFamily', label: 'Word family', description: 'Related forms and derivatives.' },
];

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
  return '<section class="meaning-editor-card" data-meaning-card data-meaning-index="' + index + '" data-meaning-id="' + escapeHtml(definition.id) + '">' +
    '<div class="meaning-editor-heading"><span class="meaning-number">' + String(index + 1).padStart(2, '0') + '</span><strong>Meaning ' + (index + 1) + '</strong>' +
      (total > 1 ? '<button class="icon-button" type="button" data-action="remove-meaning" data-index="' + index + '" aria-label="Remove meaning">' + icon('trash', 16) + '</button>' : '') +
    '</div>' +
    '<label class="form-field"><span>DEFINITION <b>*</b></span><textarea dir="' + direction + '" name="meaning-text" required rows="2" placeholder="Write a concise, precise definition…">' + escapeHtml(definition.text) + '</textarea><small class="field-guidance">Explain the specific sense, not the word’s entire range of meanings.</small></label>' +
    '<label class="form-field"><span>EXAMPLES <small>OPTIONAL · ONE PER LINE</small></span><textarea dir="' + direction + '" name="meaning-examples" rows="2" placeholder="A natural example in context.">' + escapeHtml(examples) + '</textarea><small class="field-guidance">Use a complete, natural sentence. Add one example per line.</small></label>' +
    '<div class="form-columns form-columns--relations">' +
      '<label class="form-field"><span>SYNONYMS <small>TERM | SHORT NUANCE</small></span><textarea dir="' + direction + '" name="meaning-synonyms" rows="2" placeholder="learn | acquire knowledge">' + escapeHtml(compactRelations(definition.synonyms)) + '</textarea><small class="field-guidance">Include the sense that makes the word similar. Avoid treating synonyms as perfect substitutes.</small></label>' +
      '<label class="form-field"><span>ANTONYMS <small>TERM | SHORT NUANCE</small></span><textarea dir="' + direction + '" name="meaning-antonyms" rows="2" placeholder="forget | lose what was learned">' + escapeHtml(compactRelations(definition.antonyms)) + '</textarea><small class="field-guidance">Record genuine opposites of this meaning, not simply unrelated words.</small></label>' +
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
  partOfSpeechOptions: readonly PartOfSpeechOption[],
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
      '<div class="form-field"><span>PART OF SPEECH</span>' +
        renderCustomSelect({ id: 'relation-pos-' + meaningIndex + '-' + relationIndex, label: 'Related word part of speech', value: relation.partOfSpeech ?? '', attributes: 'data-relation-field="partOfSpeech"', options: [
          { value: '', label: 'Not specified' }, ...partOfSpeechOptions.map((option) => ({ value: option.id, label: option.label })),
        ] }) + '</div>' +
      '<label class="form-field"><span>PRONUNCIATION</span><input data-relation-field="pronunciation" dir="' + direction + '" value="' + escapeHtml(relation.pronunciation ?? '') + '" placeholder="/pɑːs əˈweɪ/"></label>' +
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
  partOfSpeechOptions: readonly PartOfSpeechOption[],
): string {
  return '<details class="relation-editor-group"' + (expanded ? ' open' : '') + '>' +
    '<summary><span class="relation-editor-group__title">' + label + '<small>' + description + '</small></span><span class="relation-editor-group__count">' + items.length + '</span></summary>' +
    '<div class="relation-editor-group__body">' +
      (items.length ? items.map((item, index) => renderRelationRow(item, kind, meaningIndex, index, direction, partOfSpeechOptions)).join('') : '<p class="relation-editor-group__empty">No items added yet.</p>') +
      '<button class="button button--quiet relation-add-button" type="button" data-action="add-relation" data-kind="' + kind + '" data-meaning-index="' + meaningIndex + '">' + icon('plus', 15) + ' Add ' + label.toLowerCase().replace(/s$/, '') + '</button>' +
    '</div></details>';
}

function renderMonographMeaning(
  definition: EntryDraft['definitions'][number],
  index: number,
  total: number,
  direction: WritingDirection,
  expanded: RelationGroupKey | undefined,
  partOfSpeechOptions: readonly PartOfSpeechOption[],
): string {
  const examples = definition.examples.map((item) => item.text + (item.translation ? ' | ' + item.translation : '')).join('\n');
  return '<section class="meaning-editor-card meaning-editor-card--monograph" data-meaning-card data-meaning-index="' + index + '" data-meaning-id="' + escapeHtml(definition.id) + '">' +
    '<div class="meaning-editor-heading"><span class="meaning-number">' + String(index + 1).padStart(2, '0') + '</span><div class="meaning-editor-heading__copy"><strong>Meaning ' + (index + 1) + '</strong><small>A distinct sense of this word</small></div>' +
      (total > 1 ? '<button class="icon-button" type="button" data-action="remove-meaning" data-index="' + index + '" aria-label="Remove meaning">' + icon('trash', 16) + '</button>' : '') +
    '</div>' +
    '<label class="form-field"><span>DEFINITION <b>*</b></span><textarea dir="' + direction + '" name="meaning-text" required rows="3" placeholder="Explain this sense clearly…">' + escapeHtml(definition.text) + '</textarea><small class="field-guidance">Define the idea directly. A strong definition explains the word without simply repeating it.</small></label>' +
    '<div class="meaning-usage-fields">' +
      '<label class="form-field"><span>EXAMPLES <small>OPTIONAL · ONE PER LINE</small></span><textarea dir="' + direction + '" name="meaning-examples" rows="3" placeholder="Write a complete, natural sentence that demonstrates this meaning.">' + escapeHtml(examples) + '</textarea><small class="field-guidance">Choose a sentence where the meaning is unmistakable. Add a translation after | when useful.</small></label>' +
      '<div class="form-columns form-columns--relations">' +
        '<label class="form-field"><span>USAGE CONTEXT</span><input dir="' + direction + '" name="meaning-context" value="' + escapeHtml(definition.context ?? '') + '" placeholder="Where or when is this sense used?"><small class="field-guidance">For example: everyday conversation, academic writing, or a specific situation.</small></label>' +
        '<label class="form-field"><span>REGISTER</span><input dir="' + direction + '" name="meaning-register" value="' + escapeHtml(definition.register ?? '') + '" placeholder="neutral, formal, colloquial…"><small class="field-guidance">Describe the tone only when it changes how the word should be used.</small></label>' +
      '</div>' +
    '</div>' +
    '<details class="editor-relation-library"' + (expanded ? ' open' : '') + '><summary><span>Explore relationships</span><small>Connect this meaning to other words and expressions</small><b>' +
      relationGroups.reduce((total, group) => total + (definition[group.key]?.length ?? 0), 0) + '</b></summary>' +
      '<div class="relation-editor-groups">' +
        '<p class="relationship-intro">Relationships belong to this particular meaning. Add only words that genuinely fit this sense, then record their nuance or usage when it matters.</p>' +
        relationGroups.map((group) =>
          renderRelationGroup(group.key, group.label, group.description, definition[group.key] ?? [], index, direction, expanded === group.key, partOfSpeechOptions),
        ).join('') +
      '</div>' +
    '</details>' +
  '</section>';
}

const DEFAULT_EXAMPLES: Record<string, string> = {
  noun: 'insight',
  verb: 'to die',
  adjective: 'resilient',
  adverb: 'quietly',
  pronoun: 'they',
  preposition: 'beneath',
  conjunction: 'although',
  interjection: 'alas',
  phrase: 'once in a blue moon',
  'phrasal-verb': 'to die out',
  expression: 'to break the ice',
  other: 'a useful example',
  unspecified: 'a word or expression',
};

export function renderEditor(optionsValue: EditorOptions): string {
  const draft = optionsValue.draft;
  const format = optionsValue.format;
  const page = Math.max(0, Math.min(optionsValue.currentPage, draft.definitions.length + 1));
  const meaningIndex = page - 1;
  const isIdentityPage = page === 0;
  const isOrganisationPage = page === draft.definitions.length + 1;
  const title = optionsValue.existing ? 'Edit entry' : 'Add a word';
  const totalPages = draft.definitions.length + 2;
  const selectedCategory = optionsValue.partOfSpeechOptions.find((option) => option.id === draft.partOfSpeech);
  const example = DEFAULT_EXAMPLES[draft.partOfSpeech] ?? (selectedCategory ? 'an example of ' + selectedCategory.label.toLowerCase() : 'a word or expression');
  const groupChoices = optionsValue.collections.length
    ? optionsValue.collections.map((collection) => {
        const required = collection.id === optionsValue.requiredCollectionId;
        return '<label class="collection-choice"><input type="checkbox" name="collectionIds" value="' + escapeHtml(collection.id) + '"' +
          (optionsValue.collectionIds.includes(collection.id) ? ' checked' : '') + (required ? ' disabled' : '') + '><span>' + escapeHtml(collection.name) +
          (required ? '<small>Required · current dictionary</small>' : '') + '</span></label>';
      }).join('')
    : '<p class="collection-assignment__empty">Create a dictionary first to organize this entry.</p>';

  const pageButtons = [
    '<button type="button" class="editor-step-chip' + (page === 0 ? ' is-active' : '') + '" data-action="editor-go-page" data-page="0"><span>01</span> Word</button>',
    ...draft.definitions.map((_, index) =>
      '<button type="button" class="editor-step-chip' + (page === index + 1 ? ' is-active' : '') + '" data-action="editor-go-page" data-page="' + (index + 1) + '"><span>' + String(index + 2).padStart(2, '0') + '</span> Meaning ' + (index + 1) + '</button>'),
    '<button type="button" class="editor-step-chip' + (isOrganisationPage ? ' is-active' : '') + '" data-action="editor-go-page" data-page="' + (draft.definitions.length + 1) + '"><span>' + String(totalPages).padStart(2, '0') + '</span> Organise</button>',
  ].join('');

  let pageContent = '';
  if (isIdentityPage) {
    pageContent =
      '<section class="form-section editor-identity-section">' +
        '<div class="editor-section-heading"><div><span class="eyebrow">THE HEADWORD</span><h3>Start with the word</h3><p class="section-guidance">Record the word or expression, then choose its grammatical category.</p></div></div>' +
        '<label class="form-field form-field--wide"><span>WORD OR EXPRESSION <b>*</b></span><input class="editor-headword-input" dir="auto" name="term" required maxlength="120" value="' + escapeHtml(draft.term) + '" placeholder="e.g. ' + escapeHtml(example) + '"></label>' +
        '<input type="hidden" name="language" value="' + escapeHtml(draft.language || 'en-CA') + '">' +
        '<div class="form-field"><span>PART OF SPEECH</span>' +
          renderCustomSelect({
            id: 'entry-part-of-speech',
            name: 'partOfSpeech',
            label: 'Part of speech',
            value: draft.partOfSpeech,
            selectPurpose: 'headword-part-of-speech',
            options: optionsValue.partOfSpeechOptions.map((option) => ({
              value: option.id,
              label: option.label,
              example: DEFAULT_EXAMPLES[option.id] ?? ('an example of ' + option.label.toLowerCase()),
            })),
          }) +
        '</div>' +
        '<label class="form-field pronunciation-field"><span>PRONUNCIATION <small>OPTIONAL</small></span><input dir="auto" name="pronunciation" maxlength="160" value="' + escapeHtml(draft.pronunciation) + '" placeholder="/daɪ/"><small class="field-guidance">Use phonetic notation when you know it. Never guess a pronunciation.</small></label>' +
      '</section>';
  } else if (!isOrganisationPage) {
    const definition = draft.definitions[meaningIndex];
    const meaning = format === 'monograph'
      ? renderMonographMeaning(definition, meaningIndex, draft.definitions.length, optionsValue.writingDirection, optionsValue.expandedRelationGroup, optionsValue.partOfSpeechOptions)
      : renderCompactMeaning(definition, meaningIndex, draft.definitions.length, optionsValue.writingDirection);
    pageContent =
      '<section class="form-section editor-meanings-section">' +
        '<div class="editor-section-heading editor-section-heading--meanings"><div><span class="eyebrow">' + (format === 'monograph' ? 'BUILD THE RECORD' : 'THE ESSENTIALS') + '</span><h3>Meaning ' + (meaningIndex + 1) + '</h3><p class="section-guidance">' + (format === 'monograph' ? 'Give this sense its own precise definition, examples, context, and lexical relationships.' : 'Keep this meaning concise, with examples and essential word relationships.') + '</p></div><span class="editor-page-count">' + (meaningIndex + 1) + ' / ' + draft.definitions.length + '</span></div>' +
        '<div class="meaning-editor-list">' + meaning + '</div>' +
        '<button class="button button--quiet editor-add-meaning" type="button" data-action="add-meaning" ' + (draft.definitions.length >= 30 ? 'disabled' : '') + '>' + icon('plus', 15) + ' Add another meaning</button>' +
      '</section>';
  } else {
    pageContent =
      '<section class="form-section editor-organization-section">' +
        '<div class="editor-section-heading"><div><span class="eyebrow">FINAL STEP</span><h3>Organise this word</h3><p class="section-guidance">Choose where this entry belongs. You can assign it to more than one dictionary.</p></div></div>' +
        '<div class="collection-assignment">' + groupChoices + '</div>' +
      '</section>';
  }

  const editorDescription = format === 'monograph'
    ? 'Build a thoughtful record, one page at a time. Each meaning has its own page.'
    : 'Create a concise reference, with a separate page for every meaning.';
  const previousAction = page === 0 ? 'close-modal' : 'editor-previous-page';
  const nextButton = page < totalPages - 1
    ? '<button class="button button--accent" type="button" data-action="editor-next-page">' + icon('arrow', 16) + ' Continue</button>'
    : '<button class="button button--accent" type="submit">' + icon('check', 17) + ' Save entry</button>';

  return '<div class="modal-scrim editor-scrim" data-action="close-modal">' +
    '<section class="editor-dialog editor-dialog--' + format + '" role="dialog" aria-modal="true" aria-labelledby="editor-title" data-stop-close>' +
      '<header class="editor-header editor-header--app"><div class="editor-header-copy"><span class="eyebrow">' + (format === 'monograph' ? 'DEEP STUDY' : 'QUICK REFERENCE') + ' · STEP ' + (page + 1) + ' OF ' + totalPages + '</span><h2 id="editor-title">' + title + '</h2><p class="editor-intro-copy">' + editorDescription + '</p></div>' +
        '<button class="icon-button" data-action="close-modal" type="button" aria-label="Close editor">' + icon('close', 20) + '</button>' +
      '</header>' +
      '<nav class="editor-step-navigation" aria-label="Entry pages">' + pageButtons + '</nav>' +
      '<form id="dictionary-entry-form" data-form="entry" class="entry-form" novalidate>' +
        pageContent +
        '<footer class="editor-footer editor-footer--app">' +
          '<button class="button button--quiet" type="button" data-action="' + previousAction + '">' + (page === 0 ? 'Cancel' : icon('arrow-left', 15) + ' Back') + '</button>' +
          nextButton +
        '</footer>' +
      '</form>' +
    '</section>' +
  '</div>';
}
