import './styles/index.css';
import { LexoraApp } from './app/app';
import { createLexoraStore } from './data/factory';

const rootElement = document.getElementById('app');
if (!rootElement) throw new Error('Lexora root element was not found.');
const root: HTMLElement = rootElement;

function showBootError(error: unknown): void {
  if (root.querySelector('.app-shell')) return;
  const message = error instanceof Error ? error.message : 'Ocorreu um erro inesperado durante a inicialização.';
  root.innerHTML =
    '<main class="fatal-error" role="alert">' +
      '<span class="eyebrow">LEXORA · RECUPERAÇÃO</span>' +
      '<h1>A biblioteca não conseguiu iniciar.</h1>' +
      '<p>' + message.replace(/[&<>"']/g, '') + '</p>' +
      '<p>Os dados guardados não foram apagados. Recarrega a aplicação para tentar novamente.</p>' +
      '<button id="lexora-retry" type="button">Recarregar Lexora</button>' +
    '</main>';
}

root.addEventListener('click', (event) => {
  if ((event.target as HTMLElement).closest('#lexora-retry')) window.location.reload();
});
window.addEventListener('error', (event) => showBootError(event.error ?? event.message));
window.addEventListener('unhandledrejection', (event) => showBootError(event.reason));

const app = new LexoraApp(root, createLexoraStore());
void app.init().catch(showBootError);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/knowledge/sw.js', { scope: '/knowledge/' }).catch(() => {
      // Offline support is optional; the online application does not depend on it.
    });
  });
}
