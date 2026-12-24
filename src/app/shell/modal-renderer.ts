import type { AppModal, AppState } from '../core/app-state';
import { escapeHtml } from '../../domain/format';
import { icon } from '../components/icons';
import { renderEditor } from '../components/editor';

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
    });
  }

  if (modal.type === 'collection') {
    const editing = Boolean(modal.collectionId);
    return '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog collection-dialog" role="dialog" aria-modal="true" aria-labelledby="collection-title" data-stop-close>' +
      '<span class="eyebrow">LEXORA · ORGANIZATION</span><h2 id="collection-title">' + (editing ? 'Edit dictionary' : 'New dictionary') + '</h2>' +
      '<p>Dictionaries are separate spaces for organizing your word collections.</p>' +
      '<form data-form="collection" class="collection-form">' +
        '<label class="form-field"><span>DICTIONARY NAME <b>*</b></span><input name="name" dir="auto" required maxlength="800" value="' + escapeHtml(modal.draft.name) + '" placeholder="e.g. Canadian English"></label>' +
        '<label class="form-field"><span>DESCRIPTION</span><textarea name="description" dir="auto" rows="2" maxlength="2400" placeholder="A short description, optional.">' + escapeHtml(modal.draft.description) + '</textarea></label>' +
        '<label class="form-field"><span>COLOUR</span><select name="colour">' +
          ['rose','gold','sage','blue'].map((colour) => '<option value="' + colour + '"' + (modal.draft.colour === colour ? ' selected' : '') + '>' + ({rose:'Rose',gold:'Gold',sage:'Sage',blue:'Blue'} as Record<string,string>)[colour] + '</option>').join('') +
        '</select></label>' +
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
