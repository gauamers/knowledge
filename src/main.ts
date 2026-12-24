import './styles/index.css';
import { KnowledgeApp } from './app/app';
import { createKnowledgeStore } from './data/factory';

const root = document.getElementById('app');
if (!root) throw new Error('Knowledge root element was not found.');

const app = new KnowledgeApp(root, createKnowledgeStore());
void app.init().catch((error: unknown) => {
  root.innerHTML = '<main class="fatal-error"><span class="eyebrow">KNOWLEDGE</span><h1>Não foi possível abrir a biblioteca.</h1><p>' +
    (error instanceof Error ? error.message : 'Ocorreu um erro inesperado.') +
    '</p><button onclick="window.location.reload()">Tentar novamente</button></main>';
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/knowledge/sw.js', { scope: '/knowledge/' }).catch(() => {
      // Offline caching is optional; the dictionary remains usable without it.
    });
  });
}
