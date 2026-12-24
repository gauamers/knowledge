import '../styles/index.css';
import { LexoraApp } from '../app/app';
import { createLexoraStore } from '../data/factory';
import { runBootSequence } from './boot-sequence';

const rootElement = document.getElementById('app');
if (!rootElement) throw new Error('O elemento principal da Lexora não foi encontrado.');
const root: HTMLElement = rootElement;
const app = new LexoraApp(root, createLexoraStore());

void runBootSequence(app, root);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js', {
      scope: import.meta.env.BASE_URL,
    }).catch(() => undefined);
  });
}
