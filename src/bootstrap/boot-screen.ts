import type { AppStartupStage } from '../app/core/runtime-contract';
import type { BootCheckStatus } from './boot-checks';

type BootPhase = 'modules' | AppStartupStage;
const PHASE_MESSAGES: Record<BootPhase, string[]> = {
  modules: ['A verificar os módulos independentes…', 'A conferir a organização dos arquivos…', 'A testar a comunicação entre componentes…'],
  storage: ['A estabelecer ligação ao armazenamento local…', 'A consultar a biblioteca guardada…', 'A validar as preferências e os registos…'],
  library: ['A conferir a integridade dos dicionários…', 'A preparar as entradas e as coleções…', 'A reconciliar os dados da biblioteca…'],
  interface: ['A finalizar a interface…', 'A aplicar as preferências visuais…', 'A preparar a área de leitura…'],
};

export class BootScreen {
  private phaseTimer?: number;
  private phase: BootPhase = 'modules';
  private messageIndex = 0;
  private lastCompletedFile = 'Nenhum módulo foi confirmado ainda.';

  constructor(private readonly root: HTMLElement) {}

  start(): void {
    window.__LEXORA_BOOT_MANAGED = true;
    this.setPhase('modules');
  }

  setPhase(phase: AppStartupStage): void {
    this.phase = phase;
    this.messageIndex = 0;
    this.showCurrentMessage();
    if (this.phaseTimer) window.clearInterval(this.phaseTimer);
    this.phaseTimer = window.setInterval(() => {
      this.messageIndex = (this.messageIndex + 1) % PHASE_MESSAGES[this.phase].length;
      this.showCurrentMessage();
    }, 3000);
  }

  markCheck(id: string, status: BootCheckStatus, error?: string): void {
    const item = this.root.querySelector<HTMLElement>('[data-boot-check="' + id + '"]');
    if (!item) return;
    item.dataset.status = status;
    const indicator = item.querySelector<HTMLElement>('[data-boot-indicator]');
    if (indicator) indicator.textContent = status === 'passed' ? '✓' : status === 'failed' ? '×' : '·';
    if (status === 'passed') {
      this.lastCompletedFile = item.dataset.file ?? id;
      item.setAttribute('aria-label', this.lastCompletedFile + ': verificado');
    } else if (status === 'failed') {
      item.setAttribute('aria-label', (item.dataset.file ?? id) + ': falhou. ' + (error ?? ''));
    }
  }

  complete(): void {
    this.stop();
    document.documentElement.classList.remove('is-booting');
    document.body.classList.remove('is-booting');
    window.__LEXORA_BOOT_COMPLETED = true;
    window.__LEXORA_BOOT_MANAGED = false;
    window.__LEXORA_BOOT_ABORT = undefined;
  }

  fail(error: unknown): void {
    this.stop();
    document.documentElement.classList.remove('is-booting');
    document.body.classList.remove('is-booting');
    window.__LEXORA_BOOT_FAILED = true;
    window.__LEXORA_BOOT_MANAGED = false;
    window.__LEXORA_BOOT_ABORT = undefined;
    const message = error instanceof Error ? error.message : 'Ocorreu uma falha inesperada durante a inicialização.';
    const panel = document.createElement('main');
    panel.className = 'boot-failure';
    panel.setAttribute('role', 'alert');
    const eyebrow = document.createElement('span');
    eyebrow.className = 'boot-failure__eyebrow';
    eyebrow.textContent = 'LEXORA · DIAGNÓSTICO';
    const title = document.createElement('h1');
    title.textContent = 'A biblioteca não conseguiu iniciar.';
    const detail = document.createElement('p');
    detail.textContent = message;
    const last = document.createElement('p');
    last.className = 'boot-failure__last';
    last.textContent = 'Último módulo confirmado: ' + this.lastCompletedFile;
    const note = document.createElement('p');
    note.textContent = 'A inicialização foi interrompida. Os dados já guardados não foram apagados.';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Recarregar Lexora';
    retry.addEventListener('click', () => window.location.reload());
    panel.append(eyebrow, title, detail, last, note, retry);
    this.root.replaceChildren(panel);
  }

  private showCurrentMessage(): void {
    const message = this.root.querySelector<HTMLElement>('[data-boot-message]');
    if (!message) return;
    message.classList.remove('is-visible');
    message.textContent = PHASE_MESSAGES[this.phase][this.messageIndex];
    requestAnimationFrame(() => message.classList.add('is-visible'));
  }

  private stop(): void {
    if (this.phaseTimer) window.clearInterval(this.phaseTimer);
    this.phaseTimer = undefined;
  }
}
