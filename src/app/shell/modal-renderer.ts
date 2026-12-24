import type { AppModal, AppState } from '../core/app-state';
import type { LexicalRelation } from '../../domain/types';
import { escapeHtml } from '../../domain/format';
import { icon } from '../components/icons';
import { renderEditor } from '../components/editor';

function renderRelationModal(relation: LexicalRelation, sourceLanguage: string): string {
  const examples = relation.examples?.length
    ? '<section class="relation-detail-section"><span class="eyebrow">EXAMPLES</span>' + relation.examples.map((example) =>
        '<blockquote><p><bdi class="lexical-text" dir="auto">' + escapeHtml(example.text) + '</bdi></p>' +
        (example.translation ? '<small><bdi class="lexical-text" dir="auto">' + escapeHtml(example.translation) + '</bdi></small>' : '') +
        (example.context ? '<small>' + escapeHtml(example.context) + '</small>' : '') + '</blockquote>',
      ).join('') + '</section>'
    : '';
  return '<div class="modal-scrim relation-detail-scrim" data-action="close-modal"><section class="relation-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="relation-detail-title" data-stop-close>' +
    '<header class="relation-detail-header"><div><span class="eyebrow">RELATED TERM · ' + escapeHtml(relation.language ?? sourceLanguage) + '</span><h2 id="relation-detail-title"><bdi class="lexical-text" dir="auto">' + escapeHtml(relation.term) + '</bdi></h2>' +
      (relation.pronunciation ? '<p>' + escapeHtml(relation.pronunciation) + '</p>' : '') + '</div><button class="icon-button" data-action="close-modal" aria-label="Close">' + icon('close', 20) + '</button></header>' +
    (relation.nuance ? '<p class="relation-detail-nuance">' + escapeHtml(relation.nuance) + '</p>' : '') +
    (relation.definition ? '<section class="relation-detail-section"><span class="eyebrow">DEFINITION</span><p class="relation-detail-definition"><bdi class="lexical-text" dir="auto">' + escapeHtml(relation.definition) + '</bdi></p></section>' : '') +
    examples +
    (relation.register ? '<p class="relation-detail-register">REGISTER · ' + escapeHtml(relation.register) + '</p>' : '') +
    (relation.notes ? '<section class="relation-detail-section"><span class="eyebrow">NOTES</span><p>' + escapeHtml(relation.notes) + '</p></section>' : '') +
    '</section></div>';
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
      writingDirection: state.settings.writingDirection ?? 'auto',
      format: modal.format,
      expandedRelationGroup: modal.expandedRelationGroup,
    });
  }

  if (modal.type === 'relation') return renderRelationModal(modal.relation, modal.sourceLanguage);

  if (modal.type === 'collection') {
    const editing = Boolean(modal.collectionId);
    return '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog collection-dialog" role="dialog" aria-modal="true" aria-labelledby="collection-title" data-stop-close>' +
      '<span class="eyebrow">LEXORA · PERSONAL DICTIONARY</span><h2 id="collection-title">' + (editing ? 'Edit dictionary' : 'New dictionary') + '</h2>' +
      '<p>Choose a name and the way you want to work with its words.</p>' +
      '<form data-form="collection" class="collection-form">' +
        '<label class="form-field"><span>DICTIONARY NAME <b>*</b></span><input name="name" dir="auto" required maxlength="80" value="' + escapeHtml(modal.draft.name) + '" placeholder="e.g. Canadian English"></label>' +
        '<fieldset class="dictionary-format-choices"><legend>DICTIONARY FORMAT</legend>' +
          '<label class="dictionary-format-choice ' + (modal.draft.format === 'compendium' ? 'is-selected' : '') + '"><input type="radio" name="format" value="compendium"' + (modal.draft.format === 'compendium' ? ' checked' : '') + '>' +
            '<span class="dictionary-format-choice__title">Quick Reference</span><span class="dictionary-format-choice__description">Compact entries, concise meanings, examples, synonyms, and antonyms.</span></label>' +
          '<label class="dictionary-format-choice ' + (modal.draft.format === 'monograph' ? 'is-selected' : '') + '"><input type="radio" name="format" value="monograph"' + (modal.draft.format === 'monograph' ? ' checked' : '') + '>' +
            '<span class="dictionary-format-choice__title">Deep Study</span><span class="dictionary-format-choice__description">Detailed meanings with browsable pages for synonyms, antonyms, phrasal verbs, and expressions.</span></label>' +
        '</fieldset>' +
        '<details class="collection-optional-fields"><summary>Description & appearance</summary>' +
          '<label class="form-field"><span>DESCRIPTION</span><textarea name="description" dir="auto" rows="2" maxlength="240" placeholder="A short description, optional.">' + escapeHtml(modal.draft.description) + '</textarea></label>' +
          '<label class="form-field"><span>COLOUR</span><select name="colour">' +
            ['blue','rose','gold','sage'].map((colour) => '<option value="' + colour + '"' + (modal.draft.colour === colour ? ' selected' : '') + '>' + ({blue:'Blue',rose:'Rose',gold:'Gold',sage:'Sage'} as Record<string,string>)[colour] + '</option>').join('') +
          '</select></label>' +
        '</details>' +
        '<div class="collection-form__actions"><button class="button button--quiet" type="button" data-action="close-modal">Cancel</button><button class="button button--accent" type="submit">' + icon('check', 17) + ' ' + (editing ? 'Save changes' : 'Create dictionary') + '</button></div>' +
      '</form></section></div>';
  }

  if (modal.type === 'delete') {
    return '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog" role="dialog" aria-modal="true" data-stop-close><span class="eyebrow">CONFIRM DELETION</span><h2>Delete this entry?</h2><p>This entry will be removed from your library and all dictionaries. This action cannot be undone without a backup.</p><div><button class="button button--quiet" data-action="close-modal">Cancel</button><button class="button button--danger" data-action="confirm-delete" data-id="' +
      escapeHtml(modal.entryId) + '">' + icon('trash', 17) + ' Delete</button></div></section></div>';
  }

  return '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog" role="dialog" aria-modal="true" data-stop-close><span class="eyebrow">BACKUP IMPORT</span><h2>Replace your library?</h2><p>The file ' +
    escapeHtml(modal.filename) + ' contains ' + modal.payload.entries.length + ' entries and ' + modal.payload.collections.length +
    ' dictionaries. Your current data will be replaced.</p><div><button class="button button--quiet" data-action="close-modal">Cancel</button><button class="button button--accent" data-action="confirm-import">' +
    icon('upload', 17) + ' Import and replace</button></div></section></div>';
}
