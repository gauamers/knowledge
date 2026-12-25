import type { Collection, DictionaryDisplaySettings, DictionaryFormat, DictionarySortBy, SortDirection } from '../../domain/types';
import { makeId } from '../../domain/validation';
import { graphemeCount } from '../../domain/format';
import { getDictionaryWordCount } from '../../domain/dictionary-format';
import { DEFAULT_DICTIONARY_DISPLAY, normaliseDictionaryDisplay } from '../../domain/defaults';
import type { AppRuntime } from '../core/runtime-contract';

export class CollectionController {
  constructor(private readonly runtime: AppRuntime) {}

  openEditor(collection?: Collection, displayOpen = false): void {
    this.runtime.state.modal = {
      type: 'collection',
      collectionId: collection?.id,
      displayOpen,
      draft: {
        name: collection?.name ?? '',
        description: collection?.description ?? '',
        colour: collection?.colour ?? 'blue',
        format: collection?.format === 'monograph' ? 'monograph' : 'compendium',
        display: normaliseDictionaryDisplay(collection?.display ?? DEFAULT_DICTIONARY_DISPLAY),
      },
    };
    this.runtime.render();
    window.setTimeout(() => this.runtime.root.querySelector<HTMLInputElement>('input[name="name"]')?.focus(), 0);
  }

  async deleteCollection(id: string): Promise<void> {
    const state = this.runtime.state;
    const collection = state.collections.find((item) => item.id === id);
    if (!collection) return;

    const removedIds = new Set(collection.entryIds);
    const remainingCollections = state.collections.filter((item) => item.id !== id);
    const retainedIds = new Set(remainingCollections.flatMap((item) => item.entryIds));
    const exclusiveIds = new Set([...removedIds].filter((entryId) => !retainedIds.has(entryId)));
    const remainingEntries = state.entries.filter((entry) => !exclusiveIds.has(entry.id));

    try {
      // One storage write keeps deletion atomic: shared words survive in their other dictionaries.
      await this.runtime.store.replaceAll(remainingEntries, remainingCollections, state.settings);
      await this.runtime.refresh();
      state.modal = null;
      state.selectedCollectionId = undefined;
      state.selectedId = undefined;
      this.runtime.navigate('library');
      this.runtime.notify(
        'Dictionary deleted. ' + exclusiveIds.size + ' exclusive ' +
        (exclusiveIds.size === 1 ? 'entry was' : 'entries were') + ' also removed; shared entries were kept.',
      );
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Could not delete this dictionary.', 'error');
    }
  }

  async handleChange(event: Event): Promise<void> {
    const target = event.target as HTMLInputElement;
    const collectionId = target.dataset.collectionId;
    if (!collectionId || (target.dataset.collectionSort === undefined && target.dataset.collectionSortDirection === undefined)) return;
    const collection = this.runtime.state.collections.find((item) => item.id === collectionId);
    if (!collection) return;

    const current = normaliseDictionaryDisplay(collection.display);
    let nextDisplay: DictionaryDisplaySettings;
    if (target.dataset.collectionSort !== undefined) {
      const sortBy = target.value as DictionarySortBy;
      if (!['alphabetical', 'created', 'updated', 'meanings', 'completeness'].includes(sortBy)) return;
      nextDisplay = { ...current, sortBy };
    } else {
      const sortDirection = target.value as SortDirection;
      if (sortDirection !== 'asc' && sortDirection !== 'desc') return;
      nextDisplay = { ...current, sortDirection };
    }

    try {
      await this.runtime.store.saveCollection({ ...collection, display: nextDisplay, updatedAt: new Date().toISOString() });
      await this.runtime.refresh();
      this.runtime.render();
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Could not update dictionary order.', 'error');
    }
  }

  async submit(event: Event): Promise<void> {
    const form = event.target as HTMLFormElement;
    if (form.dataset.form !== 'collection') return;
    event.preventDefault();
    const modal = this.runtime.state.modal;
    if (modal?.type !== 'collection') return;

    const formData = new FormData(form);
    const name = String(formData.get('name') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim();
    const colour = String(formData.get('colour') ?? 'blue');
    const previous = modal.collectionId
      ? this.runtime.state.collections.find((item) => item.id === modal.collectionId)
      : undefined;
    const wordCount = previous ? getDictionaryWordCount(previous, this.runtime.state.entries) : 0;
    const formatLocked = wordCount > 0;
    const requestedFormat = formData.get('format') === 'monograph' ? 'monograph' : 'compendium';
    const display = normaliseDictionaryDisplay({
      font: formData.get('displayFont') ?? previous?.display?.font ?? 'system',
      headingScale: formData.get('headingScale') ?? previous?.display?.headingScale ?? 1,
      meaningScale: formData.get('meaningScale') ?? previous?.display?.meaningScale ?? 1,
      exampleScale: formData.get('exampleScale') ?? previous?.display?.exampleScale ?? 1,
      relationScale: formData.get('relationScale') ?? previous?.display?.relationScale ?? 1,
      highContrast: formData.get('displayContrast') === 'high',
      sortBy: formData.get('sortBy') ?? previous?.display?.sortBy ?? 'alphabetical',
      sortDirection: formData.get('sortDirection') ?? previous?.display?.sortDirection ?? 'asc',
    });
    if (formatLocked && requestedFormat !== (previous?.format === 'monograph' ? 'monograph' : 'compendium')) {
      this.runtime.notify('This dictionary already contains words. Remove every word before changing its format.', 'error');
      return;
    }
    const format: DictionaryFormat = formatLocked
      ? previous?.format === 'monograph' ? 'monograph' : 'compendium'
      : requestedFormat;
    if (!name) {
      this.runtime.notify('Enter a name for this dictionary before saving it.', 'error');
      return;
    }
    if (graphemeCount(name) > 80 || graphemeCount(description) > 240) {
      this.runtime.notify('The name or description exceeds the allowed length.', 'error');
      return;
    }

    try {
      const collection: Collection = {
        id: previous?.id ?? makeId('collection'),
        name,
        description,
        colour: ['rose', 'gold', 'sage', 'blue'].includes(colour) ? colour : 'blue',
        format,
        display,
        entryIds: previous?.entryIds ?? [],
        createdAt: previous?.createdAt ?? new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const remainInDictionary = this.runtime.state.view === 'library' && Boolean(this.runtime.state.selectedCollectionId);
      await this.runtime.store.saveCollection(collection);
      await this.runtime.refresh();
      this.runtime.state.modal = null;
      if (remainInDictionary) {
        this.runtime.state.selectedCollectionId = collection.id;
        this.runtime.state.selectedId = undefined;
        this.runtime.render();
      } else {
        this.runtime.navigate('library');
      }
      this.runtime.notify(previous ? 'Dictionary updated.' : 'Dictionary created.');
    } catch (error) {
      this.runtime.notify(error instanceof Error ? error.message : 'Could not save the dictionary.', 'error');
    }
  }
}
