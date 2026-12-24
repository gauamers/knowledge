import type { AppModal, AppState } from '../core/app-state';
import { escapeHtml } from '../../domain/format';
import { icon } from '../components/icons';
import { renderEditor } from '../components/editor';

export function renderModal(modal: AppModal, state: AppState): string {
  if (!modal) return '';

  if (modal.type === 'editor') {
    const existing = modal.entryId ? state.entries.find((entry) => entry.id === modal.entryId) : undefined;
    return renderEditor({ draft: modal.draft, existing });
  }

  if (modal.type === 'delete') {
    return '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog" role="dialog" aria-modal="true" data-stop-close><span class="eyebrow">CONFIRMAR ELIMINAÇÃO</span><h2>Eliminar esta entrada?</h2><p>A palavra será removida da biblioteca e das colecções locais. Esta acção não pode ser desfeita sem uma cópia de segurança.</p><div><button class="button button--quiet" data-action="close-modal">Cancelar</button><button class="button button--danger" data-action="confirm-delete" data-id="' +
      escapeHtml(modal.entryId) + '">' + icon('trash', 17) + ' Eliminar</button></div></section></div>';
  }

  return '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog" role="dialog" aria-modal="true" data-stop-close><span class="eyebrow">IMPORTAÇÃO DE CÓPIA</span><h2>Substituir a biblioteca?</h2><p>O ficheiro ' +
    escapeHtml(modal.filename) + ' contém ' + modal.payload.entries.length + ' entradas e ' + modal.payload.collections.length +
    ' colecções. Os dados actuais serão substituídos integralmente.</p><div><button class="button button--quiet" data-action="close-modal">Cancelar</button><button class="button button--accent" data-action="confirm-import">' +
    icon('upload', 17) + ' Importar e substituir</button></div></section></div>';
}
