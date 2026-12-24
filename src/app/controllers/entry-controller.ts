import type { Entry, EntryDraft, Definition, PartOfSpeech } from '../../domain/types';
import { parseRelations, splitLines } from '../../domain/format';
import { makeId, toEntry, validateDraft } from '../../domain/validation';
import { createBlankDefinition, createBlankDraft, parseExamples } from '../core/app-state';
import type { AppRuntime, EntryMutationPort } from '../core/runtime-contract';

export class EntryController implements EntryMutationPort {
  constructor(private readonly runtime: AppRuntime) {}

  openEditor(entry?: Entry): void {
    const draft: EntryDraft = entry ? {
      term: entry.term,
      pronunciation: entry.pronunciation,
      language: entry.language,
      partOfSpeech: entry.partOfSpeech,
      level: entry.level,
      definitions: entry.definitions.map((definition) => ({
        ...definition,
        examples: [...definition.examples],
        synonyms: [...definition.synonyms],
        antonyms: [...definition.antonyms],
      })),
      inflections: [...entry.inflections],
      collocations: [...entry.collocations],
      phrases: [...entry.phrases],
      wordFamily: [...entry.wordFamily],
      register: entry.register,
      notes: entry.notes,
      tags: [...entry.tags],
    } : createBlankDraft(this.runtime.state.settings);

    const collectionIds = entry
      ? this.runtime.state.collections.filter((collection) => collection.entryIds.includes(entry.id)).map((collection) => collection.id)
      : this.runtime.state.selectedCollectionId ? [this.runtime.state.selectedCollectionId] : [];

    this.runtime.state.modal = { type: 'editor', draft, entryId: entry?.id, collectionIds };
    this.runtime.render();
    window.setTimeout(() => this.runtime.root.querySelector<HTMLInputElement>('input[name="term"]')?.focus(), 0);
  }

  syncDraftFromForm(): void {
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'editor') return;
    const form = this.runtime.root.querySelector<HTMLFormElement>('[data-form="entry"]');
    if (!form) return;
    const formData = new FormData(form);
    const cards = Array.from(form.querySelectorAll<HTMLElement>('[data-meaning-card]'));
    const definitions: Definition[] = cards.map((card) => {
      const get = (name: string) =>
        card.querySelector<HTMLInputElement | HTMLTextAreaElement>('[name="' + name + '"]')?.value ?? '';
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

    modal.collectionIds = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="collectionIds"]:checked'))
      .map((input) => input.value);
    modal.draft = {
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

  addMeaning(): void {
    if (this.runtime.state.modal?.type !== 'editor') return;
    this.syncDraftFromForm();
    if (this.runtime.state.modal?.type !== 'editor') return;
    this.runtime.state.modal.draft.definitions.push(createBlankDefinition());
    this.runtime.render();
  }

  removeMeaning(index: number): void {
    if (this.runtime.state.modal?.type !== 'editor') return;
    this.syncDraftFromForm();
    if (this.runtime.state.modal?.type !== 'editor') return;
    if (this.runtime.state.modal.draft.definitions.length > 1) {
      this.runtime.state.modal.draft.definitions.splice(index, 1);
    }
    this.runtime.render();
  }

  async submit(event: Event): Promise<void> {
    const form = event.target as HTMLFormElement;
    if (form.dataset.form !== 'entry') return;
    event.preventDefault();
    this.syncDraftFromForm();
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'editor') return;

    const existingId = modal.entryId;
    const existing = existingId ? this.runtime.state.entries.find((entry) => entry.id === existingId) : undefined;
    const result = validateDraft(modal.draft);
    if (!result.valid || !result.value) {
      this.runtime.notify(result.errors.join(' '), 'error');
      return;
    }

    try {
      const entry = toEntry(result.value, existing);
      await this.runtime.store.saveEntry(entry);
      const selected = new Set(modal.collectionIds);
      for (const collection of this.runtime.state.collections) {
        const hadEntry = collection.entryIds.includes(entry.id);
        const shouldHaveEntry = selected.has(collection.id);
        if (hadEntry === shouldHaveEntry) continue;
        const entryIds = shouldHaveEntry
          ? [...collection.entryIds, entry.id]
          : collection.entryIds.filter((id) => id !== entry.id);
        await this.runtime.store.saveCollection({ ...collection, entryIds, updatedAt: new Date().toISOString() });
      }
      await this.runtime.refresh();
      this.runtime.state.modal = null;
      this.runtime.state.selectedId = entry.id;
      this.runtime.navigate('entry');
      this.runtime.notify(existing ? 'Entrada actualizada.' : 'Entrada adicionada à biblioteca.');
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Não foi possível guardar a entrada.', 'error');
    }
  }

  async toggleFavourite(id: string): Promise<void> {
    try {
      const entry = await this.runtime.store.getEntry(id);
      if (!entry) return;
      await this.runtime.store.saveEntry({ ...entry, favourite: !entry.favourite, updatedAt: new Date().toISOString() });
      await this.runtime.refresh();
      this.runtime.render();
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Não foi possível actualizar o favorito.', 'error');
    }
  }

  async deleteEntry(id: string): Promise<void> {
    try {
      await this.runtime.store.deleteEntry(id);
      await this.runtime.refresh();
      this.runtime.state.modal = null;
      this.runtime.state.selectedId = undefined;
      this.runtime.navigate('dictionary');
      this.runtime.notify('Entrada eliminada da biblioteca.');
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Não foi possível eliminar a entrada.', 'error');
    }
  }
}
