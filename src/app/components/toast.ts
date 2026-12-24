import { escapeHtml } from '../../domain/format';

export function renderToast(message?: string, kind: 'success' | 'error' | 'info' = 'success'): string {
  if (!message) return '';
  return '<div class="toast toast--' + kind + '" role="status">' + escapeHtml(message) + '</div>';
}
