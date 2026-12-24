import type { AppSettings, AppView, BackupEnvelope, Definition, Entry, EntryDraft, PartOfSpeech } from '../domain/types';
import { escapeHtml, parseRelations, splitLines } from '../domain/format';
import { makeId, toEntry, validateDraft } from '../domain/validation';
import { searchEntries } from '../domain/search';
import { KnowledgeRepository } from '../data/repository';
import { createBackup, downloadBackup, parseBackup } from '../data/backup';
import { renderEditor } from './components/editor';
import { icon } from './components/icons';
import { renderToast } from './components/toast';
import { renderLibrary } from './views/library';
import { renderDictionary } from './views/dictionary';
import { renderEntry } from './views/entry';
import { renderExercises } from './views/exercises';
import { renderSettings } from './views/settings';

type ModalState =
  | { type: 'editor'; draft: EntryDraft; entryId?: string }
  | { type: 'delete'; entryId: string }
  | { type: 'import'; payload: BackupEnvelope; filename: string }
  | null;

interface State {
  view: AppView;
  entries: Entry[];
  settings: AppSettings;
  selectedId?: string;
  search: string;
  partOfSpeech: PartOfSpeech | 'all';
  favouritesOnly: boolean;
  modal: ModalState;
  toast?: { message: string; kind: 'success' | 'error' | 'info' };
  exerciseId?: string;
  exerciseRevealed: boolean;
}

function blankDefinition(): Definition {
  return { id: makeId('meaning'), text: '', examples: [], synonyms: [], antonyms: [] };
}

function blankDraft(settings: AppSettings): EntryDraft {
  return {
    term: '',
    pronunciation: '',
    language: settings.defaultLanguage,
    partOfSpeech: 'verb',
    level: '',
    definitions: [blankDefinition()],
    inflections: [],
    collocations: [],
    phrases: [],
    wordFamily: [],
    register: '',
    notes: '',
    tags: [],
  };
}

function navItem(view: AppView, current: AppView, label: string, glyph: string): string {
  return '<button class="nav-item ' + (current === view || (view === 'dictionary' && current === 'entry') ? 'is-active' : '') + '" data-action="nav" data-view="' + view + '">' + icon(glyph, 19) + '<span>' + label + '</span></button>';
}

function parseExamples(value: string): Definition['examples'] {
  return splitLines(value).map((line) => {
    const [text, ...translation] = line.split('|');
    return { text: text.trim(), translation: translation.join('|').trim() || undefined };
  }).filter((example) => example.text);
}

export class KnowledgeApp {
  private readonly root: HTMLElement;
  private readonly repository = new KnowledgeRepository();
  private state: State = {
    view: 'library',
    entries: [],
    settings: { key: 'app', interfaceLanguage: 'pt-BR', defaultLanguage: 'en-CA', fontScale: 1, seeded: false },
    search: '',
    partOfSpeech: 'all',
    favouritesOnly: false,
    modal: null,
    exerciseRevealed: false,
  };
  private toastTimer?: number;

  constructor(root: HTMLElement) {
    this.root = root;
    this.root.addEventListener('click', (event) => this.onClick(event));
    this.root.addEventListener('submit', (event) => this.onSubmit(event));
    this.root.addEventListener('input', (event) => this.onInput(event));
    this.root.addEventListener('change', (event) => this.onChange(event));
  }

  async init(): Promise<void> {
    await this.repository.init();
    await this.refresh();
    this.state.exerciseId = this.state.entries[0]?.id;
    this.render();
  }

  private async refresh(): Promise<void> {
    const [entries, settings] = await Promise.all([this.repository.listEntries(), this.repository.getSettings()]);
    this.state.entries = entries;
    this.state.settings = settings;
  }

  private notify(message: string, kind: 'success' | 'error' | 'info' = 'success'): void {
    this.state.toast = { message, kind };
    this.render();
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.state.toast = undefined;
      this.render();
    }, 3600);
  }

  private render(preserveFocus = false): void {
    const active = preserveFocus ? document.activeElement as HTMLInputElement | HTMLTextAreaElement | null : null;
    const focusKey = active?.dataset.focus;
    const selectionStart = active?.selectionStart;
    const selectionEnd = active?.selectionEnd;
    const filtered = searchEntries(this.state.entries, {
      query: this.state.search,
      partOfSpeech: this.state.partOfSpeech,
      favouritesOnly: this.state.favouritesOnly,
      sort: 'alphabetical',
    });
    const nav = '<aside class="sidebar"><a class="brand-lockup" href="#library" data-action="nav" data-view="library"><span class="brand-mark">K</span><span>KNOWLEDGE<small>PERSONAL LEXICON</small></span></a><div class="sidebar-label">WORKSPACE</div><nav>' +
      navItem('library', this.state.view, 'Biblioteca', 'book') +
      navItem('dictionary', this.state.view, 'Dicionário', 'search') +
      navItem('exercises', this.state.view, 'Praticar', 'spark') +
      navItem('settings', this.state.view, 'Dados & ajustes', 'settings') +
      '</nav><div class="sidebar-bottom"><span class="privacy-pip"></span><div><strong>Local first</strong><small>Os teus dados são teus.</small></div></div></aside>';
    const header = '<header class="topbar"><div class="mobile-brand"><span class="brand-mark">K</span><strong>KNOWLEDGE</strong></div><div class="breadcrumb"><span>WORKSPACE</span><b>/</b><strong>' + this.currentLabel() + '</strong></div><label class="search-field top-search">' + icon('search', 18) + '<input data-focus="global-search" data-global-search="true" type="search" value="' + escapeHtml(this.state.search) + '" placeholder="Pesquisar no teu léxico…" autocomplete="off"><kbd>⌘ K</kbd></label><button class="top-add" data-action="new-entry">' + icon('plus', 18) + '<span>Nova entrada</span></button></header>';
    let content = '';
    if (this.state.view === 'library') content = renderLibrary(this.state.entries);
    if (this.state.view === 'dictionary') content = renderDictionary({ entries: filtered, query: this.state.search, partOfSpeech: this.state.partOfSpeech, favouritesOnly: this.state.favouritesOnly });
    if (this.state.view === 'entry') {
      const selected = this.state.entries.find((entry) => entry.id === this.state.selectedId);
      content = selected ? renderEntry(selected) : '<section class="page-view"><div class="empty-panel"><h2>Entrada não encontrada</h2><button class="button button--quiet" data-action="nav" data-view="dictionary">Voltar ao dicionário</button></div></section>';
    }
    if (this.state.view === 'exercises') {
      const exercise = this.state.entries.find((entry) => entry.id === this.state.exerciseId) ?? this.state.entries[0];
      content = renderExercises(exercise, this.state.exerciseRevealed);
    }
    if (this.state.view === 'settings') content = renderSettings(this.repository.getStorageMode(), this.state.settings);

    const editingId = this.state.modal?.type === 'editor' ? this.state.modal.entryId : undefined;
    const editingEntry = editingId ? this.state.entries.find((entry) => entry.id === editingId) : undefined;
    let modal = '';
    if (this.state.modal?.type === 'editor') {
      modal = renderEditor({ draft: this.state.modal.draft, existing: editingEntry });
    } else if (this.state.modal?.type === 'delete') {
      modal = '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog" role="dialog" aria-modal="true" data-stop-close><span class="eyebrow">CONFIRMAR ELIMINAÇÃO</span><h2>Eliminar esta entrada?</h2><p>A palavra será removida da biblioteca e das colecções locais. Esta acção não pode ser desfeita sem uma cópia de segurança.</p><div><button class="button button--quiet" data-action="close-modal">Cancelar</button><button class="button button--danger" data-action="confirm-delete" data-id="' + escapeHtml(this.state.modal.entryId) + '">' + icon('trash', 17) + ' Eliminar</button></div></section></div>';
    } else if (this.state.modal?.type === 'import') {
      modal = '<div class="modal-scrim" data-action="close-modal"><section class="confirm-dialog" role="dialog" aria-modal="true" data-stop-close><span class="eyebrow">IMPORTAÇÃO DE CÓPIA</span><h2>Substituir a biblioteca?</h2><p>O ficheiro ' + escapeHtml(this.state.modal.filename) + ' contém ' + this.state.modal.payload.entries.length + ' entradas e ' + this.state.modal.payload.collections.length + ' colecções. Os dados actuais serão substituídos integralmente.</p><div><button class="button button--quiet" data-action="close-modal">Cancelar</button><button class="button button--accent" data-action="confirm-import">' + icon('upload', 17) + ' Importar e substituir</button></div></section></div>';
    }
    this.root.innerHTML = '<div class="app-shell">' + nav + '<main class="main-shell">' + header + content + '</main></div>' +
      '<nav class="mobile-nav">' + navItem('library', this.state.view, 'Início', 'book') + navItem('dictionary', this.state.view, 'Palavras', 'search') + navItem('exercises', this.state.view, 'Prática', 'spark') + navItem('settings', this.state.view, 'Ajustes', 'settings') + '</nav>' +
      (this.state.toast ? renderToast(this.state.toast.message, this.state.toast.kind) : '') + modal;
    document.documentElement.style.setProperty('--reading-scale', String(this.state.settings.fontScale || 1));
    if (focusKey) {
      const next = this.root.querySelector<HTMLInputElement | HTMLTextAreaElement>('[data-focus="' + focusKey + '"]');
      next?.focus();
      if (next && selectionStart !== null && selectionStart !== undefined && selectionEnd !== null && selectionEnd !== undefined) {
        next.setSelectionRange(selectionStart, selectionEnd);
      }
    }
  }

  private currentLabel(): string {
    const labels: Record<AppView, string> = {
      library: 'Biblioteca',
      dictionary: 'Dicionário',
      entry: 'Entrada lexical',
      exercises: 'Praticar',
      settings: 'Dados & ajustes',
    };
    return labels[this.state.view];
  }

  private openEditor(entry?: Entry): void {
    const draft: EntryDraft = entry ? {
      term: entry.term,
      pronunciation: entry.pronunciation,
      language: entry.language,
      partOfSpeech: entry.partOfSpeech,
      level: entry.level,
      definitions: entry.definitions.map((definition) => ({ ...definition, examples: [...definition.examples], synonyms: [...definition.synonyms], antonyms: [...definition.antonyms] })),
      inflections: [...entry.inflections],
      collocations: [...entry.collocations],
      phrases: [...entry.phrases],
      wordFamily: [...entry.wordFamily],
      register: entry.register,
      notes: entry.notes,
      tags: [...entry.tags],
    } : blankDraft(this.state.settings);
    this.state.modal = { type: 'editor', draft, entryId: entry?.id };
    this.render();
    window.setTimeout(() => this.root.querySelector<HTMLInputElement>('input[name="term"]')?.focus(), 0);
  }

  private syncDraftFromForm(): void {
    if (this.state.modal?.type !== 'editor') return;
    const form = this.root.querySelector<HTMLFormElement>('[data-form="entry"]');
    if (!form) return;
    const formData = new FormData(form);
    const cards = Array.from(form.querySelectorAll<HTMLElement>('[data-meaning-card]'));
    const definitions = cards.map((card) => {
      const get = (name: string) => card.querySelector<HTMLInputElement | HTMLTextAreaElement>('[name="' + name + '"]')?.value ?? '';
      return {
        id: makeId('meaning'),
        text: get('meaning-text').trim(),
        examples: parseExamples(get('meaning-examples')),
        synonyms: parseRelations(get('meaning-synonyms')),
        antonyms: parseRelations(get('meaning-antonyms')),
        context: get('meaning-context').trim() || undefined,
        register: get('meaning-register').trim() || undefined,
      };
    });
    this.state.modal.draft = {
      term: String(formData.get('term') ?? ''),
      pronunciation: String(formData.get('pronunciation') ?? ''),
      language: String(formData.get('language') ?? 'en-CA') as EntryDraft['language'],
      partOfSpeech: String(formData.get('partOfSpeech') ?? 'other') as PartOfSpeech,
      level: String(formData.get('level') ?? ''),
      definitions,
      inflections: splitLines(String(formData.get('inflections') ?? '')),
      collocations: splitLines(String(formData.get('collocations') ?? '')),
      phrases: splitLines(String(formData.get('phrases') ?? '')),
      wordFamily: splitLines(String(formData.get('wordFamily') ?? '')),
      register: String(formData.get('register') ?? ''),
      notes: String(formData.get('notes') ?? ''),
      tags: splitLines(String(formData.get('tags') ?? '')),
    };
  }

  private onClick(event: Event): void {
    const target = event.target as HTMLElement;
    const actionElement = target.closest<HTMLElement>('[data-action]');
    if (!actionElement) return;
    const action = actionElement.dataset.action;
    const id = actionElement.dataset.id;
    if (action === 'close-modal' && actionElement.classList.contains('modal-scrim') && target.closest('[data-stop-close]')) return;
    if (action === 'nav') {
      const view = actionElement.dataset.view as AppView;
      if (view) {
        this.state.view = view;
        this.state.modal = null;
        if (view === 'dictionary') this.state.selectedId = undefined;
        this.render();
      }
    } else if (action === 'open-entry' && id) {
      this.state.selectedId = id;
      this.state.view = 'entry';
      this.state.modal = null;
      this.render();
    } else if (action === 'new-entry') {
      this.openEditor();
    } else if (action === 'edit-entry' && id) {
      const entry = this.state.entries.find((item) => item.id === id);
      if (entry) this.openEditor(entry);
    } else if (action === 'close-modal') {
      this.state.modal = null;
      this.render();
    } else if (action === 'add-meaning' && this.state.modal?.type === 'editor') {
      this.syncDraftFromForm();
      this.state.modal.draft.definitions.push(blankDefinition());
      this.render();
    } else if (action === 'remove-meaning' && this.state.modal?.type === 'editor') {
      this.syncDraftFromForm();
      const index = Number(actionElement.dataset.index);
      if (this.state.modal.draft.definitions.length > 1) this.state.modal.draft.definitions.splice(index, 1);
      this.render();
    } else if (action === 'toggle-favourite' && id) {
      void this.toggleFavourite(id);
    } else if (action === 'delete-entry' && id) {
      this.state.modal = { type: 'delete', entryId: id };
      this.render();
    } else if (action === 'confirm-delete' && id) {
      void this.deleteEntry(id);
    } else if (action === 'filter-pos') {
      this.state.partOfSpeech = (actionElement.dataset.pos as PartOfSpeech) ?? 'all';
      this.state.favouritesOnly = false;
      this.state.view = 'dictionary';
      this.render();
    } else if (action === 'toggle-favourites-filter') {
      this.state.favouritesOnly = !this.state.favouritesOnly;
      this.render();
    } else if (action === 'clear-search') {
      this.state.search = '';
      this.state.partOfSpeech = 'all';
      this.state.favouritesOnly = false;
      this.render();
    } else if (action === 'export-backup') {
      void this.exportBackup();
    } else if (action === 'import-trigger') {
      this.root.querySelector<HTMLInputElement>('#backup-file')?.click();
    } else if (action === 'confirm-import' && this.state.modal?.type === 'import') {
      void this.confirmImport();
    } else if (action === 'reveal-answer') {
      this.state.exerciseRevealed = true;
      this.render();
    } else if (action === 'next-card') {
      const candidates = this.state.entries;
      if (candidates.length) {
        const currentIndex = candidates.findIndex((entry) => entry.id === this.state.exerciseId);
        this.state.exerciseId = candidates[(currentIndex + 1) % candidates.length].id;
      }
      this.state.exerciseRevealed = false;
      this.render();
    }
  }

  private async onSubmit(event: Event): Promise<void> {
    const form = event.target as HTMLFormElement;
    if (form.dataset.form !== 'entry') return;
    event.preventDefault();
    this.syncDraftFromForm();
    if (this.state.modal?.type !== 'editor') return;
    const draft = this.state.modal.draft;
    const existingId = this.state.modal.entryId;
    const existing = existingId ? this.state.entries.find((entry) => entry.id === existingId) : undefined;
    const result = validateDraft(draft);
    if (!result.valid || !result.value) {
      this.notify(result.errors.join(' '), 'error');
      return;
    }
    try {
      const entry = toEntry(result.value, existing);
      await this.repository.saveEntry(entry);
      await this.refresh();
      this.state.modal = null;
      this.state.selectedId = entry.id;
      this.state.view = 'entry';
      this.notify(existing ? 'Entrada actualizada.' : 'Entrada adicionada à biblioteca.');
    } catch (error) {
      this.notify(error instanceof Error ? error.message : 'Não foi possível guardar a entrada.', 'error');
    }
  }

  private onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.dataset.globalSearch !== undefined || target.dataset.searchInput !== undefined) {
      this.state.search = target.value;
      if (this.state.view !== 'dictionary') this.state.view = 'dictionary';
      this.render(true);
    }
  }

  private async onChange(event: Event): Promise<void> {
    const target = event.target as HTMLInputElement | HTMLSelectElement;
    if (target instanceof HTMLInputElement && target.type === 'file' && target.id === 'backup-file') {
      const file = target.files?.[0];
      if (!file) return;
      try {
        const payload = await parseBackup(file);
        this.state.modal = { type: 'import', payload, filename: file.name };
        this.render();
      } catch (error) {
        this.notify(error instanceof Error ? error.message : 'Não foi possível importar a cópia.', 'error');
      } finally {
        target.value = '';
      }
    }
    if (target instanceof HTMLSelectElement && target.dataset.filterPos !== undefined) {
      this.state.partOfSpeech = target.value as PartOfSpeech | 'all';
      this.render();
    }
    if (target instanceof HTMLSelectElement && target.dataset.settingFont !== undefined) {
      const scale = Number(target.value);
      this.state.settings = { ...this.state.settings, fontScale: scale };
      await this.repository.saveSettings(this.state.settings);
      this.render();
      this.notify('Preferência de leitura actualizada.', 'success');
    }
  }

  private async toggleFavourite(id: string): Promise<void> {
    const entry = await this.repository.getEntry(id);
    if (!entry) return;
    await this.repository.saveEntry({ ...entry, favourite: !entry.favourite, updatedAt: new Date().toISOString() });
    await this.refresh();
    this.render();
  }

  private async deleteEntry(id: string): Promise<void> {
    await this.repository.deleteEntry(id);
    await this.refresh();
    this.state.modal = null;
    this.state.selectedId = undefined;
    this.state.view = 'dictionary';
    this.notify('Entrada eliminada da biblioteca.');
  }

  private async confirmImport(): Promise<void> {
    if (this.state.modal?.type !== 'import') return;
    try {
      const payload = this.state.modal.payload;
      await this.repository.replaceAll(payload.entries, payload.collections, { ...payload.settings, seeded: true });
      await this.refresh();
      this.state.modal = null;
      this.state.view = 'library';
      this.state.exerciseId = this.state.entries[0]?.id;
      this.notify('Cópia importada e validada com sucesso.');
    } catch (error) {
      this.notify(error instanceof Error ? error.message : 'Não foi possível substituir a biblioteca.', 'error');
    }
  }

  private async exportBackup(): Promise<void> {
    const [entries, collections, settings] = await Promise.all([
      this.repository.listEntries(),
      this.repository.listCollections(),
      this.repository.getSettings(),
    ]);
    downloadBackup(createBackup(entries, collections, settings));
    await this.repository.saveSettings({ ...settings, lastBackupAt: new Date().toISOString() });
    this.notify('Cópia de segurança preparada para guardar.');
  }
}
