import type { AppView } from '../domain/types';
import type { DictionaryStore } from '../data/ports/dictionary-store';
import { createFeatureRegistry } from './features/registry';
import { createInitialState, type AppState, type ToastKind } from './core/app-state';
import type { AppRuntime, AppStartupStage } from './core/runtime-contract';
import { createActionRegistry } from './actions/register-actions';
import { EntryController } from './controllers/entry-controller';
import { CollectionController } from './controllers/collection-controller';
import { BackupController } from './controllers/backup-controller';
import { SearchController } from './controllers/search-controller';
import { SettingsController } from './controllers/settings-controller';
import { renderAppFrame } from './shell/app-frame';
import { renderModal } from './shell/modal-renderer';
import { renderToast } from './components/toast';
import { isInterfaceTheme } from '../domain/theme-registry';
import { refreshLayoutSafety } from './components/layout-safety';
import { closeCustomSelect, closeOpenCustomSelects, handleCustomSelectKeydown } from './components/custom-select-behaviour';

function assertStartupActive(signal?: AbortSignal): void {
  if (signal?.aborted) throw new Error('Startup was interrupted.');
}

export class DictionaryApp implements AppRuntime {
  readonly root: HTMLElement;
  readonly state: AppState = createInitialState();
  readonly store: DictionaryStore;
  readonly features = createFeatureRegistry();
  private readonly entries: EntryController;
  private readonly collections: CollectionController;
  private readonly backup: BackupController;
  private readonly search: SearchController;
  private readonly settings: SettingsController;
  private readonly actions: ReturnType<typeof createActionRegistry>;
  private toastTimer?: number;

  constructor(root: HTMLElement, store: DictionaryStore) {
    this.root = root;
    this.store = store;
    this.entries = new EntryController(this);
    this.collections = new CollectionController(this);
    this.backup = new BackupController(this);
    this.search = new SearchController(this);
    this.settings = new SettingsController(this);
    this.actions = createActionRegistry(this, this.entries, this.backup, this.search, this.collections, this.settings);

    this.root.addEventListener('click', (event) => this.handleClick(event));
    this.root.addEventListener('submit', (event) => void this.handleSubmit(event));
    this.root.addEventListener('input', (event) => this.search.handleInput(event));
    this.root.addEventListener('change', (event) => void this.handleChange(event));
    this.root.addEventListener('keydown', (event) => handleCustomSelectKeydown(event as KeyboardEvent, this.root));
    this.root.addEventListener('focusout', (event) => this.handleFocusOut(event as FocusEvent));
    const refreshLayout = () => refreshLayoutSafety(this.root);
    window.addEventListener('resize', refreshLayout, { passive: true });
    window.addEventListener('orientationchange', refreshLayout, { passive: true });
    window.visualViewport?.addEventListener('resize', refreshLayout, { passive: true });
    window.addEventListener('southstar:languagechange', refreshLayout);
    if ('ResizeObserver' in window) {
      const layoutObserver = new ResizeObserver(refreshLayout);
      layoutObserver.observe(this.root);
    }
  }

  async init(onProgress?: (stage: AppStartupStage) => void, signal?: AbortSignal): Promise<void> {
    onProgress?.('storage');
    assertStartupActive(signal);
    await this.store.init();
    assertStartupActive(signal);
    onProgress?.('library');
    await this.refresh();
    assertStartupActive(signal);
    this.state.exerciseId = this.state.entries[0]?.id;
    onProgress?.('interface');
    this.render();
  }

  async refresh(): Promise<void> {
    const [entries, collections, settings] = await Promise.all([
      this.store.listEntries(),
      this.store.listCollections(),
      this.store.getSettings(),
    ]);
    this.state.entries = entries;
    this.state.collections = collections.map((collection) => ({
      ...collection,
      format: collection.format === 'monograph' ? 'monograph' : 'compendium',
    }));
    this.state.settings = settings;
  }

  navigate(view: AppView): void {
    const next: AppView = this.features.has(view) ? view : 'library';
    this.state.view = next;
    if (next === 'settings') this.state.settingsSection = 'home';
    this.state.modal = null;
    if (next === 'dictionary') {
      this.state.selectedId = undefined;
      this.state.selectedCollectionId = undefined;
    }
    if (next === 'library') {
      this.state.selectedId = undefined;
      this.state.selectedCollectionId = undefined;
    }
    this.render();
  }

  notify(message: string, kind: ToastKind = 'success'): void {
    this.state.toast = { message, kind };
    this.render();
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.state.toast = undefined;
      this.render();
    }, 5200);
  }

  render(preserveFocus = false): void {
    const active = preserveFocus ? document.activeElement as HTMLInputElement | HTMLTextAreaElement | null : null;
    const focusKey = active?.dataset.focus;
    const selectionStart = active?.selectionStart;
    const selectionEnd = active?.selectionEnd;
    const renderContext = { state: this.state, storageMode: this.store.getStorageMode() };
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

    const settings = this.state.settings;
    document.documentElement.lang = window.SouthstarLanguage?.getLanguage() ?? document.documentElement.lang ?? 'en-CA';
    document.documentElement.dataset.theme = isInterfaceTheme(settings.theme) ? settings.theme : 'dark';
    document.documentElement.style.setProperty('--reading-scale', String(settings.fontScale || 1));
    document.documentElement.style.setProperty('--interface-scale', String(settings.fontScale || 1));
    document.documentElement.dataset.interfaceFont = settings.contentFont ?? 'system';
    document.documentElement.dataset.smallTextFont = settings.smallTextFont ?? 'legible';
    document.documentElement.dataset.lineSpacing = settings.lineSpacing ?? 'normal';
    document.documentElement.dataset.highContrast = settings.highContrast ? 'on' : 'off';
    document.documentElement.dataset.highSecondaryContrast = settings.highSecondaryContrast ? 'on' : 'off';
    refreshLayoutSafety(this.root);
    if (focusKey) {
      const next = this.root.querySelector<HTMLInputElement | HTMLTextAreaElement>('[data-focus="' + focusKey + '"]');
      next?.focus();
      if (next && selectionStart !== null && selectionStart !== undefined && selectionEnd !== null && selectionEnd !== undefined) {
        next.setSelectionRange(selectionStart, selectionEnd);
      }
    }
  }

  private async handleSubmit(event: Event): Promise<void> {
    await this.entries.submit(event);
    await this.collections.submit(event);
  }

  private handleClick(event: Event): void {
    const target = event.target as HTMLElement;
    closeOpenCustomSelects(this.root, target);
    const element = target.closest<HTMLElement>('[data-action]');
    if (!element) return;
    const action = element.dataset.action;
    if (!action) return;
    void this.actions.dispatch(action, element, event).catch((error: unknown) => {
      this.notify(error instanceof Error ? error.message : 'Could not complete this action.', 'error');
    });
  }

  private handleFocusOut(event: FocusEvent): void {
    const target = event.target as HTMLElement;
    const wrapper = target.closest<HTMLElement>('.custom-select.is-open');
    const next = event.relatedTarget as Node | null;
    if (wrapper && (!next || !wrapper.contains(next))) closeCustomSelect(wrapper);
  }

  private async handleChange(event: Event): Promise<void> {
    await this.backup.handleChange(event);
    await this.collections.handleChange(event);
    this.search.handleChange(event);
    await this.settings.handleChange(event);
  }
}
