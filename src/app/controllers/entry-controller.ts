import type {
  DictionaryFormat, Entry, EntryDraft, Definition, LexicalRelation, PartOfSpeech,
  RelationGroupKey, RelationSense,
} from '../../domain/types';
import { inferLanguageTagFromScript, parseRelations } from '../../domain/format';
import { makeId, toEntry, validateDraft } from '../../domain/validation';
import { createBlankDefinition, createBlankDraft, parseExamples } from '../core/app-state';
import type { AppRuntime, EntryMutationPort } from '../core/runtime-contract';

const RELATION_GROUPS: RelationGroupKey[] = [
  'synonyms', 'antonyms', 'phrasalVerbs', 'expressions', 'collocations', 'wordFamily',
];

function readRelationRows(card: HTMLElement, kind: RelationGroupKey): LexicalRelation[] {
  return Array.from(card.querySelectorAll<HTMLElement>('[data-relation-card][data-relation-kind="' + kind + '"]')).map((row) => {
    const read = (field: string) =>
      row.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('[data-relation-field="' + field + '"]')?.value.trim() ?? '';
    const senses: RelationSense[] = Array.from(row.querySelectorAll<HTMLElement>('[data-relation-sense]')).map((sense) => {
      const readSense = (field: string) =>
        sense.querySelector<HTMLInputElement | HTMLTextAreaElement>('[data-relation-sense-field="' + field + '"]')?.value.trim() ?? '';
      return {
        id: sense.dataset.senseId || makeId('sense'),
        text: readSense('text'),
        register: readSense('register') || undefined,
        region: readSense('region') || undefined,
        examples: parseExamples(readSense('examples')),
        notes: readSense('notes') || undefined,
      };
    }).filter((sense) => sense.text);

    return {
      term: read('term'),
      nuance: read('nuance') || undefined,
      definition: read('definition') || undefined,
      examples: parseExamples(read('examples')),
      pronunciation: read('pronunciation') || undefined,
      language: inferLanguageTagFromScript(read('term')),
      partOfSpeech: read('partOfSpeech') as LexicalRelation['partOfSpeech'] || undefined,
      register: read('register') || undefined,
      region: read('region') || undefined,
      usageLabels: read('usageLabels').split(',').map((label) => label.trim()).filter(Boolean),
      grammaticalPattern: read('grammaticalPattern') || undefined,
      notes: read('notes') || undefined,
      senses,
    };
  }).filter((relation) => relation.term);
}

function mergeCompactRelations(value: string, previous: LexicalRelation[]): LexicalRelation[] {
  return parseRelations(value).map((relation) => {
    const match = previous.find((item) => item.term.toLocaleLowerCase() === relation.term.toLocaleLowerCase());
    return match ? { ...match, ...relation } : relation;
  });
}

export class EntryController implements EntryMutationPort {
  constructor(private readonly runtime: AppRuntime) {}

  openEditor(entry?: Entry): void {
    const state = this.runtime.state;
    const requiredCollectionId = entry ? undefined
      : state.view === 'library' ? state.selectedCollectionId : undefined;
    const activeCollection = requiredCollectionId
      ? state.collections.find((collection) => collection.id === requiredCollectionId)
      : undefined;
    if (!entry && !activeCollection) {
      this.runtime.notify('Create or open a dictionary before adding a word. Words must belong to a dictionary.', 'error');
      if (state.view !== 'library') this.runtime.navigate('library');
      return;
    }
    const memberships = entry
      ? state.collections.filter((collection) => collection.entryIds.includes(entry.id))
      : [];
    const collectionIds = entry
      ? memberships.map((collection) => collection.id)
      : activeCollection ? [activeCollection.id] : [];
    const dictionaryForFormat = entry
      ? state.collections.find((collection) => collection.id === state.selectedCollectionId) ?? memberships[0]
      : activeCollection;
    const format: DictionaryFormat = dictionaryForFormat?.format === 'monograph' ? 'monograph' : 'compendium';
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
        phrasalVerbs: [...(definition.phrasalVerbs ?? [])],
        expressions: [...(definition.expressions ?? [])],
        collocations: [...(definition.collocations ?? [])],
        wordFamily: [...(definition.wordFamily ?? [])],
      })),
      inflections: [...entry.inflections],
      collocations: [...entry.collocations],
      phrases: [...entry.phrases],
      wordFamily: [...entry.wordFamily],
      register: entry.register,
      notes: entry.notes,
      tags: [...entry.tags],
    } : createBlankDraft(state.settings);

    if (entry && format === 'monograph' && draft.definitions[0]) {
      const first = draft.definitions[0];
      if (!first.expressions?.length) first.expressions = entry.phrases.map((term) => ({ term }));
      if (!first.collocations?.length) first.collocations = entry.collocations.map((term) => ({ term }));
      if (!first.wordFamily?.length) first.wordFamily = entry.wordFamily.map((term) => ({ term }));
    }

    state.modal = {
      type: 'editor',
      draft,
      entryId: entry?.id,
      collectionIds,
      requiredCollectionId: activeCollection?.id,
      format,
      returnToLibrary: state.view === 'library',
      page: 0,
    };
    this.runtime.render();
    window.setTimeout(() => this.runtime.root.querySelector<HTMLInputElement>('input[name="term"]')?.focus(), 0);
  }

  syncDraftFromForm(): void {
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'editor') return;
    const form = this.runtime.root.querySelector<HTMLFormElement>('[data-form="entry"]');
    if (!form) return;

    const termInput = form.querySelector<HTMLInputElement>('input[name="term"]');
    const languageInput = form.querySelector<HTMLInputElement>('input[name="language"]');
    const pronunciationInput = form.querySelector<HTMLInputElement>('input[name="pronunciation"]');
    const partOfSpeechInput = form.querySelector<HTMLInputElement>('input[name="partOfSpeech"]');
    const card = form.querySelector<HTMLElement>('[data-meaning-card]');

    if (card) {
      const index = Number(card.dataset.meaningIndex);
      if (Number.isInteger(index) && index >= 0 && index < modal.draft.definitions.length) {
        const get = (name: string) =>
          card.querySelector<HTMLInputElement | HTMLTextAreaElement>('[name="' + name + '"]')?.value ?? '';
        const previous = modal.draft.definitions[index];
        const next: Definition = {
          id: card.dataset.meaningId || previous.id || makeId('meaning'),
          text: get('meaning-text').trim(),
          examples: parseExamples(get('meaning-examples')),
          synonyms: modal.format === 'compendium'
            ? mergeCompactRelations(get('meaning-synonyms'), previous.synonyms ?? [])
            : readRelationRows(card, 'synonyms'),
          antonyms: modal.format === 'compendium'
            ? mergeCompactRelations(get('meaning-antonyms'), previous.antonyms ?? [])
            : readRelationRows(card, 'antonyms'),
          phrasalVerbs: modal.format === 'monograph' ? readRelationRows(card, 'phrasalVerbs') : [...(previous.phrasalVerbs ?? [])],
          expressions: modal.format === 'monograph' ? readRelationRows(card, 'expressions') : [...(previous.expressions ?? [])],
          collocations: modal.format === 'monograph' ? readRelationRows(card, 'collocations') : [...(previous.collocations ?? [])],
          wordFamily: modal.format === 'monograph' ? readRelationRows(card, 'wordFamily') : [...(previous.wordFamily ?? [])],
          context: modal.format === 'monograph' ? get('meaning-context').trim() || undefined : previous.context,
          register: modal.format === 'monograph' ? get('meaning-register').trim() || undefined : previous.register,
        };
        modal.draft.definitions[index] = next;
      }
    }

    if (form.querySelector('input[name="collectionIds"]')) {
      modal.collectionIds = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="collectionIds"]:checked'))
        .map((input) => input.value);
    }

    const term = termInput?.value ?? modal.draft.term;
    modal.draft = {
      ...modal.draft,
      term,
      pronunciation: pronunciationInput?.value ?? modal.draft.pronunciation,
      language: termInput
        ? inferLanguageTagFromScript(term, modal.draft.language || 'en-CA')
        : languageInput?.value ?? modal.draft.language,
      partOfSpeech: partOfSpeechInput?.value ?? modal.draft.partOfSpeech,
    };
  }

  nextEditorPage(): void {
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'editor') return;
    this.syncDraftFromForm();
    if (!modal.draft.term.trim()) {
      this.runtime.notify('Enter a word or expression before continuing.', 'error');
      this.runtime.root.querySelector<HTMLInputElement>('input[name="term"]')?.focus();
      return;
    }
    modal.page = Math.min(modal.draft.definitions.length + 1, modal.page + 1);
    this.runtime.render();
  }

  previousEditorPage(): void {
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'editor') return;
    this.syncDraftFromForm();
    modal.page = Math.max(0, modal.page - 1);
    this.runtime.render();
  }

  goToEditorPage(page: number): void {
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'editor' || !Number.isInteger(page)) return;
    this.syncDraftFromForm();
    modal.page = Math.max(0, Math.min(modal.draft.definitions.length + 1, page));
    this.runtime.render();
  }

  addMeaning(): void {
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'editor') return;
    this.syncDraftFromForm();
    if (modal.draft.definitions.length >= 30) {
      this.runtime.notify('An entry can contain up to 30 meanings.', 'error');
      return;
    }
    modal.draft.definitions.push(createBlankDefinition());
    modal.page = modal.draft.definitions.length;
    this.runtime.render();
  }

  removeMeaning(index: number): void {
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'editor') return;
    this.syncDraftFromForm();
    const previousCount = modal.draft.definitions.length;
    if (previousCount <= 1 || !Number.isInteger(index) || index < 0 || index >= previousCount) return;
    modal.draft.definitions.splice(index, 1);

    if (modal.page === previousCount + 1) {
      modal.page = modal.draft.definitions.length + 1;
    } else if (modal.page > index + 1) {
      modal.page -= 1;
    } else if (modal.page === index + 1) {
      modal.page = Math.min(modal.page, modal.draft.definitions.length);
    }
    this.runtime.render();
  }

  addRelation(kind: RelationGroupKey, meaningIndex: number): void {
    if (!RELATION_GROUPS.includes(kind) || this.runtime.state.modal?.type !== 'editor') return;
    this.syncDraftFromForm();
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'editor') return;
    const meaning = modal.draft.definitions[meaningIndex];
    if (!meaning) return;
    meaning[kind] = [...(meaning[kind] ?? []), { term: '', examples: [], senses: [] }];
    modal.expandedRelationGroup = kind;
    this.runtime.render();
  }

  removeRelation(kind: RelationGroupKey, meaningIndex: number, relationIndex: number): void {
    if (!RELATION_GROUPS.includes(kind) || this.runtime.state.modal?.type !== 'editor') return;
    this.syncDraftFromForm();
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'editor') return;
    const meaning = modal.draft.definitions[meaningIndex];
    if (!meaning) return;
    meaning[kind] = (meaning[kind] ?? []).filter((_, index) => index !== relationIndex);
    modal.expandedRelationGroup = kind;
    this.runtime.render();
  }

  addRelationSense(kind: RelationGroupKey, meaningIndex: number, relationIndex: number): void {
    if (!RELATION_GROUPS.includes(kind) || this.runtime.state.modal?.type !== 'editor') return;
    this.syncDraftFromForm();
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'editor') return;
    const relation = modal.draft.definitions[meaningIndex]?.[kind]?.[relationIndex];
    if (!relation) return;
    relation.senses = [...(relation.senses ?? []), {
      id: makeId('sense'),
      text: '',
      examples: [],
    }];
    modal.expandedRelationGroup = kind;
    this.runtime.render();
  }

  removeRelationSense(kind: RelationGroupKey, meaningIndex: number, relationIndex: number, senseIndex: number): void {
    if (!RELATION_GROUPS.includes(kind) || this.runtime.state.modal?.type !== 'editor') return;
    this.syncDraftFromForm();
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'editor') return;
    const relation = modal.draft.definitions[meaningIndex]?.[kind]?.[relationIndex];
    if (!relation) return;
    relation.senses = (relation.senses ?? []).filter((_, index) => index !== senseIndex);
    modal.expandedRelationGroup = kind;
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
    const availableCollectionIds = new Set(this.runtime.state.collections.map((collection) => collection.id));
    const selectedCollectionIds = new Set(modal.collectionIds.filter((id) => availableCollectionIds.has(id)));
    if (!selectedCollectionIds.size) {
      this.runtime.notify('Add this word to at least one dictionary before saving it.', 'error');
      return;
    }
    if (modal.requiredCollectionId && !selectedCollectionIds.has(modal.requiredCollectionId)) {
      this.runtime.notify('A new word must remain in the dictionary where it was created.', 'error');
      return;
    }
    const result = validateDraft(modal.draft);
    if (!result.valid || !result.value) {
      this.runtime.notify(result.errors.join(' '), 'error');
      return;
    }

    try {
      const entry = toEntry(result.value, existing);
      const state = this.runtime.state;
      const nextEntries = existing
        ? state.entries.map((item) => item.id === entry.id ? entry : item)
        : [...state.entries, entry];
      const updatedAt = new Date().toISOString();
      const nextCollections = state.collections.map((collection) => {
        const hadEntry = collection.entryIds.includes(entry.id);
        const shouldHaveEntry = selectedCollectionIds.has(collection.id);
        if (hadEntry === shouldHaveEntry) return collection;
        const entryIds = shouldHaveEntry
          ? [...collection.entryIds, entry.id]
          : collection.entryIds.filter((id) => id !== entry.id);
        return { ...collection, entryIds, updatedAt };
      });
      // Commit the word and its dictionary memberships together; never persist an orphaned entry.
      await this.runtime.store.replaceAll(nextEntries, nextCollections, state.settings);
      await this.runtime.refresh();
      this.runtime.state.modal = null;
      if (modal.returnToLibrary) {
        this.runtime.state.selectedId = existing ? entry.id : undefined;
        this.runtime.render();
      } else {
        this.runtime.state.selectedId = entry.id;
        this.runtime.navigate('entry');
      }
      this.runtime.notify(existing ? 'Entry updated.' : 'Entry added to your dictionary.');
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Could not save the entry.', 'error');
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
      this.runtime.notify(error instanceof Error ? error.message : 'Could not update the favourite.', 'error');
    }
  }

  async deleteEntry(id: string): Promise<void> {
    try {
      const state = this.runtime.state;
      const remainingEntries = state.entries.filter((entry) => entry.id !== id);
      const remainingCollections = state.collections.map((collection) => ({
        ...collection,
        entryIds: collection.entryIds.filter((entryId) => entryId !== id),
      }));
      await this.runtime.store.replaceAll(remainingEntries, remainingCollections, state.settings);
      await this.runtime.refresh();
      this.runtime.state.modal = null;
      this.runtime.state.selectedId = undefined;
      if (this.runtime.state.view === 'library' && this.runtime.state.selectedCollectionId) this.runtime.render();
      else this.runtime.navigate('dictionary');
      this.runtime.notify('Entry deleted from your library.');
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Could not delete the entry.', 'error');
    }
  }
}
