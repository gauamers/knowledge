import type { AppModal, AppState } from '../core/app-state';
import type { LexicalRelation, RelationGroupKey, RelationSense } from '../../domain/types';
import { escapeHtml } from '../../domain/format';
import { getDictionaryWordCount } from '../../domain/dictionary-format';
import { paginateRelations, RELATION_PAGE_SIZE, sortRelations } from '../../domain/relation-pages';
import { icon } from '../components/icons';
import { renderEditor } from '../components/editor';
import { renderCustomSelect } from '../components/custom-select';

const GROUP_LABELS: Record<RelationGroupKey, string> = {
  synonyms: 'Synonyms',
  antonyms: 'Antonyms',
  phrasalVerbs: 'Phrasal verbs',
  expressions: 'Expressions',
  collocations: 'Collocations',
  wordFamily: 'Word family',
};

function renderExampleItems(examples: NonNullable<LexicalRelation['examples']>): string {
  if (!examples.length) return '';
  return '<section class="relation-detail-section"><span class="eyebrow">EXAMPLES</span>' + examples.map((example) =>
    '<blockquote><p><bdi class="lexical-text" dir="auto">' + escapeHtml(example.text) + '</bdi></p>' +
    (example.translation ? '<small><bdi class="lexical-text" dir="auto">' + escapeHtml(example.translation) + '</bdi></small>' : '') +
    (example.context ? '<small>' + escapeHtml(example.context) + '</small>' : '') + '</blockquote>',
  ).join('') + '</section>';
}

function renderRelationSenseDetail(sense: RelationSense, index: number): string {
  return '<section class="relation-sense-detail"><div class="relation-sense-detail__heading"><span class="eyebrow">SENSE ' + String(index + 1).padStart(2, '0') + '</span>' +
    '<h3><bdi class="lexical-text" dir="auto">' + escapeHtml(sense.text) + '</bdi></h3></div>' +
    ((sense.register || sense.region) ? '<div class="relation-detail-labels">' +
      (sense.register ? '<span>' + escapeHtml(sense.register) + '</span>' : '') +
      (sense.region ? '<span>' + escapeHtml(sense.region) + '</span>' : '') +
    '</div>' : '') +
    (sense.examples.length ? renderExampleItems(sense.examples) : '') +
    (sense.notes ? '<p class="relation-sense-detail__notes">' + escapeHtml(sense.notes) + '</p>' : '') +
  '</section>';
}

function renderRelationModal(relation: LexicalRelation, sourceLanguage: string): string {
  const senses = relation.senses ?? [];
  const labels = [
    ...(relation.usageLabels ?? []),
    ...(relation.register ? [relation.register] : []),
    ...(relation.region ? [relation.region] : []),
  ];
  return '<div class="modal-scrim relation-detail-scrim" data-action="close-modal"><section class="relation-detail-dialog relation-detail-dialog--full" role="dialog" aria-modal="true" aria-labelledby="relation-detail-title" data-stop-close>' +
    '<header class="relation-detail-header"><div><span class="eyebrow">RELATED TERM · ' + escapeHtml(relation.language ?? sourceLanguage) + '</span>' +
      '<h2 id="relation-detail-title"><bdi class="lexical-text" dir="auto">' + escapeHtml(relation.term) + '</bdi></h2>' +
      (relation.pronunciation ? '<p>' + escapeHtml(relation.pronunciation) + '</p>' : '') +
      (relation.partOfSpeech ? '<span class="relation-detail-pos">' + escapeHtml(relation.partOfSpeech) + '</span>' : '') +
    '</div><button class="icon-button" data-action="close-modal" aria-label="Back to relationship list">' + icon('back', 20) + '</button></header>' +
    (labels.length ? '<div class="relation-detail-labels">' + labels.map((label) => '<span>' + escapeHtml(label) + '</span>').join('') + '</div>' : '') +
    (relation.nuance ? '<p class="relation-detail-nuance">' + escapeHtml(relation.nuance) + '</p>' : '') +
    (relation.definition ? '<section class="relation-detail-section"><span class="eyebrow">DEFINITION IN THIS CONTEXT</span><p class="relation-detail-definition"><bdi class="lexical-text" dir="auto">' + escapeHtml(relation.definition) + '</bdi></p></section>' : '') +
    (relation.grammaticalPattern ? '<section class="relation-detail-section"><span class="eyebrow">GRAMMATICAL PATTERN</span><p class="relation-detail-definition"><bdi class="lexical-text" dir="auto">' + escapeHtml(relation.grammaticalPattern) + '</bdi></p></section>' : '') +
    renderExampleItems(relation.examples ?? []) +
    (senses.length ? '<section class="relation-detail-senses"><div class="relation-detail-senses__heading"><span class="eyebrow">OTHER RECORDED SENSES</span><span>' + senses.length + '</span></div>' + senses.map(renderRelationSenseDetail).join('') + '</section>' : '') +
    (relation.notes ? '<section class="relation-detail-section"><span class="eyebrow">EDITORIAL NOTES</span><p>' + escapeHtml(relation.notes) + '</p></section>' : '') +
    '</section></div>';
}

function renderRelationBrowser(modal: Extract<AppModal, { type: 'relation-browser' }>, state: AppState): string {
  const entry = state.entries.find((item) => item.id === modal.entryId);
  const meaning = entry?.definitions[modal.meaningIndex];
  const sourceItems = meaning?.[modal.kind] ?? [];
  if (!entry || !meaning) {
    return '<div class="modal-scrim" data-action="close-modal"><section class="relation-browser-dialog" role="dialog" aria-modal="true" data-stop-close><h2>Relationship list unavailable</h2><p>The source meaning could not be found.</p><button class="button button--quiet" data-action="close-modal">Close</button></section></div>';
  }

  const sorted = sortRelations(sourceItems, entry.language);
  const page = paginateRelations(sorted, modal.page, RELATION_PAGE_SIZE);
  const cards = page.items.map((item, pageIndex) => {
    const originalIndex = sourceItems.indexOf(item);
    const labels = [
      ...(item.usageLabels ?? []),
      ...(item.register ? [item.register] : []),
      ...(item.region ? [item.region] : []),
    ];
    const preview = item.definition ?? item.nuance ?? item.senses?.[0]?.text ?? '';
    const example = item.examples?.[0]?.text ?? item.senses?.[0]?.examples?.[0]?.text;
    return '<button class="relation-browser-item" type="button" data-action="open-relation" data-entry-id="' + escapeHtml(entry.id) +
      '" data-meaning-index="' + modal.meaningIndex + '" data-kind="' + modal.kind + '" data-relation-index="' + originalIndex + '">' +
      '<span class="relation-browser-item__index">' + String(page.start + pageIndex).padStart(2, '0') + '</span>' +
      '<span class="relation-browser-item__main"><strong><bdi class="lexical-text" dir="auto">' + escapeHtml(item.term) + '</bdi></strong>' +
        (labels.length ? '<span class="relation-browser-item__labels">' + labels.slice(0, 3).map((label) => '<small>' + escapeHtml(label) + '</small>').join('') + '</span>' : '') +
        (preview ? '<span class="relation-browser-item__preview">' + escapeHtml(preview) + '</span>' : '') +
        (example ? '<span class="relation-browser-item__example">“' + escapeHtml(example) + '”</span>' : '') +
      '</span><span class="relation-browser-item__arrow">' + icon('chevron-right', 17) + '</span>' +
    '</button>';
  }).join('');

  const pageStart = page.total ? page.start : 0;
  return '<div class="modal-scrim relation-browser-scrim" data-action="close-modal"><section class="relation-browser-dialog" role="dialog" aria-modal="true" aria-labelledby="relation-browser-title" data-stop-close>' +
    '<header class="relation-browser-header"><div><span class="eyebrow">DEEP STUDY · RELATIONSHIP BROWSER</span>' +
      '<h2 id="relation-browser-title">' + GROUP_LABELS[modal.kind] + '</h2>' +
      '<p><bdi class="lexical-text" dir="auto">' + escapeHtml(entry.term) + '</bdi> · Meaning ' + (modal.meaningIndex + 1) + '</p></div>' +
      '<button class="icon-button" data-action="close-modal" aria-label="Close relationship browser">' + icon('close', 20) + '</button></header>' +
    '<div class="relation-browser-summary"><span>' + page.total + ' items</span><span>Alphabetical order · ' + RELATION_PAGE_SIZE + ' per page</span></div>' +
    '<div class="relation-browser-list">' + (cards || '<div class="empty-panel"><h3>No related items</h3><p>There are no items in this group yet.</p></div>') + '</div>' +
    '<footer class="relation-browser-pagination"><span>Showing ' + pageStart + '–' + page.end + ' of ' + page.total + '</span>' +
      '<div><button class="button button--quiet" type="button" data-action="relation-browser-page" data-direction="-1"' + (page.page <= 0 ? ' disabled' : '') + '>' + icon('arrow-left', 15) + ' Previous</button>' +
      '<span class="relation-browser-page-number">Page ' + (page.page + 1) + ' of ' + page.pageCount + '</span>' +
      '<button class="button button--quiet" type="button" data-action="relation-browser-page" data-direction="1"' + (page.page >= page.pageCount - 1 ? ' disabled' : '') + '>Next ' + icon('arrow', 15) + '</button></div>' +
    '</footer></section></div>';
}

export function renderModal(modal: AppModal, state: AppState): string {
  if (!modal) return '';

  if (modal.type === 'editor') {
    const existing = modal.entryId ? state.entries.find((entry) => entry.id === modal.entryId) : undefined;
    return renderEditor({
      draft: modal.draft,
      existing,
      collections: state.collections,
      collectionIds: modal.collectionIds,
      requiredCollectionId: modal.requiredCollectionId,
      writingDirection: 'auto',
      format: modal.format,
      currentPage: modal.page,
      partOfSpeechOptions: state.settings.partOfSpeechOptions,
      expandedRelationGroup: modal.expandedRelationGroup,
    });
  }

  if (modal.type === 'relation-browser') return renderRelationBrowser(modal, state);

  if (modal.type === 'relation') return renderRelationModal(modal.relation, modal.sourceLanguage);

  if (modal.type === 'collection') {
    const editing = Boolean(modal.collectionId);
    const editingCollection = modal.collectionId
      ? state.collections.find((collection) => collection.id === modal.collectionId)
      : undefined;
    const wordCount = editingCollection ? getDictionaryWordCount(editingCollection, state.entries) : 0;
    const formatLocked = wordCount > 0;
    const selectedFormat = formatLocked
      ? editingCollection?.format === 'monograph' ? 'monograph' : 'compendium'
      : modal.draft.format;
    const page = modal.page ?? 0;
    const formatControl = formatLocked
      ? '<input type="hidden" name="format" value="' + selectedFormat + '">' +
        '<div class="dictionary-format-locked"><span class="eyebrow">FORMAT LOCKED</span><strong>' + (selectedFormat === 'monograph' ? 'Deep Study' : 'Quick Reference') + '</strong>' +
          '<p>This dictionary contains ' + wordCount + ' ' + (wordCount === 1 ? 'word' : 'words') + '. Its format cannot be changed until every word is removed.</p></div>'
      : '<fieldset class="dictionary-format-choices"><legend>DICTIONARY FORMAT</legend>' +
          '<label class="dictionary-format-choice ' + (selectedFormat === 'compendium' ? 'is-selected' : '') + '"><input type="radio" name="format" value="compendium"' + (selectedFormat === 'compendium' ? ' checked' : '') + '>' +
            '<span class="dictionary-format-choice__title">Quick Reference</span><span class="dictionary-format-choice__description">A concise reference for everyday words, meanings, examples, and essential relationships.</span></label>' +
          '<label class="dictionary-format-choice ' + (selectedFormat === 'monograph' ? 'is-selected' : '') + '"><input type="radio" name="format" value="monograph"' + (selectedFormat === 'monograph' ? ' checked' : '') + '>' +
            '<span class="dictionary-format-choice__title">Deep Study</span><span class="dictionary-format-choice__description">A detailed study with distinct meanings and browsable lexical relationships.</span></label>' +
        '</fieldset>' +
        '<p class="dictionary-format-note">' + (editing
          ? 'The format is locked as soon as a word is added. Remove all words before changing it.'
          : 'The format becomes locked after the first word is added. You can change it again once the dictionary is empty.') + '</p>';

    const display = modal.draft.display;
    const pageOne = '<section class="collection-wizard-page collection-wizard-page--identity" aria-labelledby="collection-step-one-title">' +
      '<span class="eyebrow">STEP 1 · THE BASICS</span><h3 id="collection-step-one-title">Give your dictionary its identity.</h3>' +
      '<p class="collection-wizard-copy">Choose a clear name and the reference format that suits the way you want to study.</p>' +
      '<label class="form-field"><span>DICTIONARY NAME <b>*</b></span><input name="name" dir="auto" required maxlength="80" value="' + escapeHtml(modal.draft.name) + '" placeholder="e.g. Canadian English"></label>' +
      formatControl +
      '</section>';
    const pageTwo = '<section class="collection-wizard-page collection-wizard-page--presentation" aria-labelledby="collection-step-two-title">' +
      '<span class="eyebrow">STEP 2 · PRESENTATION</span><h3 id="collection-step-two-title">Make the dictionary feel right.</h3>' +
      '<p class="collection-wizard-copy">Set its description, visual identity, reading preferences, and the way entries are ordered.</p>' +
      '<div class="collection-wizard-panel"><div class="collection-wizard-panel__heading"><strong>About this dictionary</strong><span>A short introduction and visual accent.</span></div>' +
        '<div class="collection-wizard-grid collection-wizard-grid--about">' +
          '<label class="form-field"><span>DESCRIPTION</span><textarea name="description" dir="auto" rows="2" maxlength="240" placeholder="What will this dictionary help you collect or study?">' + escapeHtml(modal.draft.description) + '</textarea></label>' +
          '<div class="form-field"><span>COLOUR</span>' +
            renderCustomSelect({ id: 'collection-colour', name: 'colour', label: 'Dictionary accent', value: modal.draft.colour, options: [
              { value: 'blue', label: 'Blue' }, { value: 'rose', label: 'Rose' }, { value: 'gold', label: 'Gold' }, { value: 'sage', label: 'Sage' },
            ] }) + '</div>' +
        '</div></div>' +
      '<div class="collection-wizard-panel"><div class="collection-wizard-panel__heading"><strong>Content appearance</strong><span>Only affects words inside this dictionary.</span></div>' +
        '<div class="collection-wizard-grid">' +
          '<div class="form-field"><span>CONTENT TYPEFACE</span>' +
            renderCustomSelect({ id: 'dictionary-display-font', name: 'displayFont', label: 'Dictionary typeface', value: display.font, options: [
              { value: 'system', label: 'Device system' }, { value: 'serif', label: 'Serif' }, { value: 'mono', label: 'Monospaced' },
            ] }) + '</div>' +
          '<div class="form-field"><span>WORD HEADING SIZE</span>' +
            renderCustomSelect({ id: 'dictionary-heading-scale', name: 'headingScale', label: 'Word heading size', value: String(display.headingScale), options: [
              { value: '0.85', label: 'Smaller' }, { value: '1', label: 'Standard' }, { value: '1.1', label: 'Large' }, { value: '1.2', label: 'Extra large' }, { value: '1.35', label: 'Largest' },
            ] }) + '</div>' +
          '<div class="form-field"><span>MEANING TEXT SIZE</span>' +
            renderCustomSelect({ id: 'dictionary-meaning-scale', name: 'meaningScale', label: 'Meaning text size', value: String(display.meaningScale), options: [
              { value: '0.85', label: 'Smaller' }, { value: '1', label: 'Standard' }, { value: '1.1', label: 'Large' }, { value: '1.2', label: 'Extra large' }, { value: '1.35', label: 'Largest' },
            ] }) + '</div>' +
          '<div class="form-field"><span>EXAMPLE TEXT SIZE</span>' +
            renderCustomSelect({ id: 'dictionary-example-scale', name: 'exampleScale', label: 'Example text size', value: String(display.exampleScale), options: [
              { value: '0.85', label: 'Smaller' }, { value: '1', label: 'Standard' }, { value: '1.1', label: 'Large' }, { value: '1.2', label: 'Extra large' }, { value: '1.35', label: 'Largest' },
            ] }) + '</div>' +
          '<div class="form-field"><span>RELATED WORDS TEXT SIZE</span>' +
            renderCustomSelect({ id: 'dictionary-relation-scale', name: 'relationScale', label: 'Related words text size', value: String(display.relationScale), options: [
              { value: '0.85', label: 'Smaller' }, { value: '1', label: 'Standard' }, { value: '1.1', label: 'Large' }, { value: '1.2', label: 'Extra large' }, { value: '1.35', label: 'Largest' },
            ] }) + '</div>' +
          '<div class="form-field"><span>CONTENT CONTRAST</span>' +
            renderCustomSelect({ id: 'dictionary-display-contrast', name: 'displayContrast', label: 'Dictionary content contrast', value: display.highContrast ? 'high' : 'normal', options: [
              { value: 'normal', label: 'Standard' }, { value: 'high', label: 'High contrast' },
            ] }) + '</div>' +
        '</div></div>' +
      '<div class="collection-wizard-panel"><div class="collection-wizard-panel__heading"><strong>Entry order</strong><span>Choose how words appear in the dictionary.</span></div>' +
        '<div class="collection-wizard-grid collection-wizard-grid--order">' +
          '<div class="form-field"><span>ENTRY ORDER</span>' +
            renderCustomSelect({ id: 'dictionary-display-sort', name: 'sortBy', label: 'Dictionary entry order', value: display.sortBy, options: [
              { value: 'alphabetical', label: 'Alphabetical' }, { value: 'created', label: 'Date added' }, { value: 'updated', label: 'Last updated' }, { value: 'meanings', label: 'Number of meanings' }, { value: 'completeness', label: 'Record completeness' },
            ] }) + '</div>' +
          '<div class="form-field"><span>ORDER DIRECTION</span>' +
            renderCustomSelect({ id: 'dictionary-display-sort-direction', name: 'sortDirection', label: 'Sort direction', value: display.sortDirection, options: [
              { value: 'asc', label: 'A to Z / least to most' }, { value: 'desc', label: 'Z to A / most to least' },
            ] }) + '</div>' +
        '</div></div>' +
      '<p class="collection-wizard-note">You can return to the first page to rename the dictionary or change its format before saving.</p>' +
      '</section>';

    return '<div class="modal-scrim collection-wizard-scrim" data-action="close-modal"><section class="confirm-dialog collection-dialog collection-dialog--page-' + (page + 1) + '" role="dialog" aria-modal="true" aria-labelledby="collection-title" data-stop-close>' +
      '<header class="collection-wizard-header"><div><span class="eyebrow">DICTIONARY · PERSONAL DICTIONARY</span><h2 id="collection-title">' + (editing ? 'Edit dictionary' : 'Create a dictionary') + '</h2>' +
        '<p>' + (page === 0 ? 'Start with the essentials. You can customise its presentation on the next page.' : 'Your dictionary’s presentation is saved with it and can be changed later in Settings.') + '</p></div>' +
        '<button class="icon-button" type="button" data-action="close-modal" aria-label="Close dictionary setup">' + icon('close', 19) + '</button></header>' +
      '<div class="collection-wizard-progress" aria-label="Dictionary setup progress">' +
        '<div class="' + (page === 0 ? 'is-current' : 'is-complete') + '"><span>01</span><strong>Basics</strong></div><i></i>' +
        '<div class="' + (page === 1 ? 'is-current' : '') + '"><span>02</span><strong>Presentation</strong></div></div>' +
      '<form data-form="collection" class="collection-form collection-wizard-form" novalidate>' +
        (page === 0 ? pageOne : pageTwo) +
        '<footer class="collection-form__actions">' +
          (page === 0
            ? '<button class="button button--quiet" type="button" data-action="close-modal">Cancel</button><button class="button button--accent" type="button" data-action="collection-next-page">Continue to presentation ' + icon('arrow', 15) + '</button>'
            : '<button class="button button--quiet" type="button" data-action="collection-previous-page">' + icon('arrow-left', 15) + ' Back</button><button class="button button--accent" type="submit">' + icon('check', 17) + ' ' + (editing ? 'Save changes' : 'Create dictionary') + '</button>') +
        '</footer></form></section></div>';
  }

  if (modal.type === 'donations') {
    return '<div class="modal-scrim donation-scrim" data-action="close-modal"><section class="confirm-dialog donation-dialog" role="dialog" aria-modal="true" aria-labelledby="donation-title" data-stop-close>' +
      '<header class="donation-dialog__header"><div><span class="eyebrow">DICTIONARY · SUPPORT</span><h2 id="donation-title">Support DICTIONARY</h2></div>' +
      '<button class="icon-button" type="button" data-action="close-modal" aria-label="Close donation window">' + icon('close', 19) + '</button></header>' +
      '<p class="donation-dialog__intro">Your contribution helps keep DICTIONARY independent and supports its continued development.</p>' +
      '<section class="donation-method"><div class="donation-method__heading"><span>01 · BRAZIL</span><strong>Pix</strong></div>' +
      '<p>Send a Pix transfer from any compatible Brazilian banking app. No Wise account is needed.</p>' +
      '<div class="donation-pix-key"><code>b31bea2a-5133-480d-b767-0ded5a0ff832</code>' +
      '<button class="button button--quiet" type="button" data-action="copy-donation-pix-key">Copy Pix key</button></div>' +
      '<small class="donation-method__note">In your banking app, choose Pix key, select a random key, and paste the code above.</small></section>' +
      '<section class="donation-method"><div class="donation-method__heading"><span>02 · INTERNATIONAL</span><strong>Wise</strong></div>' +
      '<p>Contribute through the Wise payment page.</p>' +
      '<a class="button button--accent donation-wise-link" href="https://wise.com/pay/me/marcoskauaf1" target="_blank" rel="noopener noreferrer">Continue with Wise</a>' +
      '<small class="donation-method__note">Wise may ask the payer to sign in, depending on the payment route and its requirements.</small></section>' +
      '<p class="donation-dialog__privacy">Payments are handled by the selected provider or banking app. DICTIONARY does not collect banking credentials or card details.</p>' +
      '</section></div>';
  }

  if (modal.type === 'reset-categories') {
    return '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="reset-categories-title" data-stop-close>' +
      '<span class="eyebrow">CATEGORY ORGANISATION</span><h2 id="reset-categories-title">Restore the original list?</h2>' +
      '<p>This replaces your current category names, descriptions, and order with the original DICTIONARY list. Existing words keep their saved category identifiers, even when a category is no longer present.</p>' +
      '<div><button class="button button--quiet" type="button" data-action="close-modal">Cancel</button><button class="button button--accent" type="button" data-action="confirm-reset-part-options">' + icon('rotate-ccw', 16) + ' Restore original list</button></div>' +
    '</section></div>';
  }

  if (modal.type === 'delete-collection') {
    const collection = state.collections.find((item) => item.id === modal.collectionId);
    if (!collection) return '';
    const otherIds = new Set(state.collections.filter((item) => item.id !== collection.id).flatMap((item) => item.entryIds));
    const uniqueCount = new Set(collection.entryIds.filter((id) => !otherIds.has(id))).size;
    const sharedCount = new Set(collection.entryIds.filter((id) => otherIds.has(id))).size;
    return '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-dictionary-title" data-stop-close>' +
      '<span class="eyebrow">DICTIONARY MANAGEMENT</span><h2 id="delete-dictionary-title">Delete this dictionary?</h2>' +
      '<p><bdi dir="auto">' + escapeHtml(collection.name) + '</bdi> and its organisation will be removed. ' +
      (uniqueCount ? uniqueCount + ' ' + (uniqueCount === 1 ? 'word belongs' : 'words belong') + ' only to this dictionary and will also be deleted. ' : '') +
      (sharedCount ? sharedCount + ' shared ' + (sharedCount === 1 ? 'word will remain' : 'words will remain') + ' in your other dictionaries. ' : '') +
      'This action cannot be undone without a backup.</p>' +
      '<div><button class="button button--quiet" data-action="close-modal">Keep dictionary</button>' +
      '<button class="button button--danger" data-action="confirm-delete-collection" data-id="' + escapeHtml(collection.id) + '">' + icon('trash', 17) + ' Delete dictionary</button></div>' +
    '</section></div>';
  }

  if (modal.type === 'delete') {
    return '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog" role="dialog" aria-modal="true" data-stop-close><span class="eyebrow">CONFIRM DELETION</span><h2>Delete this word?</h2><p>This word and all its meanings and relationships will be removed from your library and every dictionary containing it. This action cannot be undone without a backup.</p><div><button class="button button--quiet" data-action="close-modal">Cancel</button><button class="button button--danger" data-action="confirm-delete" data-id="' +
      escapeHtml(modal.entryId) + '">' + icon('trash', 17) + ' Delete</button></div></section></div>';
  }

  return '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog" role="dialog" aria-modal="true" data-stop-close><span class="eyebrow">BACKUP IMPORT</span><h2>Replace your library?</h2><p>The file ' +
    escapeHtml(modal.filename) + ' contains ' + modal.payload.entries.length + ' entries and ' + modal.payload.collections.length +
    ' dictionaries. Your current data will be replaced.</p><div><button class="button button--quiet" data-action="close-modal">Cancel</button><button class="button button--accent" data-action="confirm-import">' +
    icon('upload', 17) + ' Import and replace</button></div></section></div>';
}
