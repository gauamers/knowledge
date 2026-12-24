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
      '<span class="eyebrow">LEXORA · ORGANIZAÇÃO</span><h2 id="collection-title">' + (editing ? 'Editar dicionário' : 'Novo dicionário') + '</h2>' +
      '<p>Os grupos são espaços independentes para organizar os teus conjuntos de palavras.</p>' +
      '<form data-form="collection" class="collection-form">' +
        '<label class="form-field"><span>NOME DO DICIONÁRIO <b>*</b></span><input name="name" dir="auto" required maxlength="800" value="' + escapeHtml(modal.draft.name) + '" placeholder="e.g. Canadian English"></label>' +
        '<label class="form-field"><span>DESCRIÇÃO</span><textarea name="description" dir="auto" rows="2" maxlength="2400" placeholder="Uma breve descrição, opcional.">' + escapeHtml(modal.draft.description) + '</textarea></label>' +
        '<label class="form-field"><span>IDENTIDADE VISUAL</span><select name="colour">' +
          ['rose','gold','sage','blue'].map((colour) => '<option value="' + colour + '"' + (modal.draft.colour === colour ? ' selected' : '') + '>' + ({rose:'Rosa',gold:'Dourado',sage:'Sálvia',blue:'Azul'} as Record<string,string>)[colour] + '</option>').join('') +
        '</select></label>' +
        '<div class="collection-form__actions"><button class="button button--quiet" type="button" data-action="close-modal">Cancelar</button><button class="button button--accent" type="submit">' + icon('check', 17) + ' ' + (editing ? 'Guardar alterações' : 'Criar dicionário') + '</button></div>' +
      '</form></section></div>';
  }

  if (modal.type === 'delete') {
    return '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog" role="dialog" aria-modal="true" data-stop-close><span class="eyebrow">CONFIRMAR ELIMINAÇÃO</span><h2>Eliminar esta entrada?</h2><p>A palavra será removida da biblioteca e das colecções locais. Esta acção não pode ser desfeita sem uma cópia de segurança.</p><div><button class="button button--quiet" data-action="close-modal">Cancelar</button><button class="button button--danger" data-action="confirm-delete" data-id="' +
      escapeHtml(modal.entryId) + '">' + icon('trash', 17) + ' Eliminar</button></div></section></div>';
  }

  return '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog" role="dialog" aria-modal="true" data-stop-close><span class="eyebrow">IMPORTAÇÃO DE CÓPIA</span><h2>Substituir a biblioteca?</h2><p>O ficheiro ' +
    escapeHtml(modal.filename) + ' contém ' + modal.payload.entries.length + ' entradas e ' + modal.payload.collections.length +
    ' dicionários. Os dados actuais serão substituídos integralmente.</p><div><button class="button button--quiet" data-action="close-modal">Cancelar</button><button class="button button--accent" data-action="confirm-import">' +
    icon('upload', 17) + ' Importar e substituir</button></div></section></div>';
}
