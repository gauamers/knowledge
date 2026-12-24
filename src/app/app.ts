import type { AppView } from '../domain/types';
import type { KnowledgeStore } from '../data/ports/knowledge-store';
import { createFeatureRegistry } from './features/registry';
import { createInitialState, type AppState, type ToastKind } from './core/app-state';
import type { AppRuntime } from './core/runtime-contract';
import { createActionRegistry } from './actions/register-actions';
import { EntryController } from './controllers/entry-controller';
import { BackupController } from './controllers/backup-controller';
import { SearchController } from './controllers/search-controller';
import { SettingsController } from './controllers/settings-controller';
import { renderAppFrame } from './shell/app-frame';
import { renderModal } from './shell/modal-renderer';
import { renderToast } from './components/toast';

export class KnowledgeApp implements AppRuntime {
  readonly root: HTMLElement;
  readonly state: AppState = createInitialState();
  readonly store: KnowledgeStore;
  readonly features = createFeatureRegistry();
  private readonly entries: EntryController;
  private readonly backup: BackupController;
  private readonly search: SearchController;
  private readonly settings: SettingsController;
  private readonly actions: ReturnType<typeof createActionRegistry>;
  private toastTimer?: number;

  constructor(root: HTMLElement, store: KnowledgeStore) {
    this.root = root;
    this.store = store;

    this.entries = new EntryController(this);
    this.backup = new BackupController(this);
    this.search = new SearchController(this);
    this.settings = new SettingsController(this);
    this.actions = createActionRegistry(this, this.entries, this.backup, this.search);

    this.root.addEventListener('click', (event) => this.handleClick(event));
    this.root.addEventListener('submit', (event) => void this.entries.submit(event));
    this.root.addEventListener('input', (event) => this.search.handleInput(event));
    this.root.addEventListener('change', (event) => void this.handleChange(event));
  }

  async init(): Promise<void> {
    await this.store.init();
    await this.refresh();
    this.state.exerciseId = this.state.entries[0]?.id;
    this.render();
  }

  async refresh(): Promise<void> {
    const [entries, settings] = await Promise.all([
      this.store.listEntries(),
      this.store.getSettings(),
    ]);
    this.state.entries = entries;
    this.state.settings = settings;
  }

  navigate(view: AppView): void {
    const next: AppView = this.features.has(view) ? view : 'library';
    this.state.view = next;
    this.state.modal = null;
    if (next === 'dictionary') this.state.selectedId = undefined;
    this.render();
  }

  notify(message: string, kind: ToastKind = 'success'): void {
    this.state.toast = { message, kind };
    this.render();
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.state.toast = undefined;
      this.render();
    }, 3600);
  }

  render(preserveFocus = false): void {
    const active = preserveFocus ? document.activeElement as HTMLInputElement | HTMLTextAreaElement | null : null;
    const focusKey = active?.dataset.focus;
    const selectionStart = active?.selectionStart;
    const selectionEnd = active?.selectionEnd;
    const renderContext = {
      state: this.state,
      storageMode: this.store.getStorageMode(),
    };
    const content = this.features.render(this.state.view, renderContext)
      ?? this.features.render('library', renderContext)
      ?? '';

    this.root.innerHTML = renderAppFrame(
      this.state,
      this.features,
      content,
      renderModal(this.state.modal, this.state),
      this.state.toast ? renderToast(this.state.toast.message, this.state.toast.kind) : '',
    );

    document.documentElement.style.setProperty('--reading-scale', String(this.state.settings.fontScale || 1));
    if (focusKey) {
      const next = this.root.querySelector<HTMLInputElement | HTMLTextAreaElement>('[data-focus="' + focusKey + '"]');
      next?.focus();
      if (next && selectionStart !== null && selectionStart !== undefined && selectionEnd !== null && selectionEnd !== undefined) {
        next.setSelectionRange(selectionStart, selectionEnd);
      }
    }
  }

  private handleClick(event: Event): void {
    const target = event.target as HTMLElement;
    const element = target.closest<HTMLElement>('[data-action]');
    if (!element) return;
    const action = element.dataset.action;
    if (!action) return;
    void this.actions.dispatch(action, element, event).catch((error: unknown) => {
      this.notify(error instanceof Error ? error.message : 'Não foi possível executar esta acção.', 'error');
    });
  }

  private async handleChange(event: Event): Promise<void> {
    await this.backup.handleChange(event);
    this.search.handleChange(event);
    await this.settings.handleChange(event);
  }
}
