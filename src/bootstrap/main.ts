import '../styles/index.css';
import { LexoraApp } from '../app/app';
import { createLexoraStore } from '../data/factory';
import { cleanLegacyStorage } from '../data/reset-legacy-storage';
import { runBootSequence } from './boot-sequence';

const rootElement = document.getElementById('app');
const bootLayer = document.getElementById('boot-layer');

if (!rootElement) throw new Error('O elemento principal da Lexora não foi encontrado.');
if (!bootLayer) throw new Error('A camada de inicialização da Lexora não foi encontrada.');

const root: HTMLElement = rootElement;

// Clean only files, databases, caches and service workers owned by older Lexora builds.
// Cleanup is deliberately non-blocking: it must never hold the application startup.
void cleanLegacyStorage().catch(() => undefined);

const app = new LexoraApp(root, createLexoraStore());
void runBootSequence(app, root, bootLayer);
