import type { AppState, ToastKind } from './app-state';
import type { AppView, Entry, RelationGroupKey } from '../../domain/types';
import type { DictionaryStore } from '../../data/ports/dictionary-store';
import type { FeatureRegistry } from './feature-registry';

export type AppStartupStage = 'storage' | 'library' | 'interface';

export interface AppRuntime {
  readonly root: HTMLElement;
  readonly state: AppState;
  readonly store: DictionaryStore;
  readonly features: FeatureRegistry;
  render(preserveFocus?: boolean): void;
  refresh(): Promise<void>;
  notify(message: string, kind?: ToastKind): void;
  navigate(view: AppView): void;
}

export interface FeatureRenderContext {
  readonly state: Readonly<AppState>;
  readonly storageMode: ReturnType<DictionaryStore['getStorageMode']>;
}

export interface EntryMutationPort {
  openEditor(entry?: Entry): void;
  syncDraftFromForm(): void;
  addMeaning(): void;
  removeMeaning(index: number): void;
  nextEditorPage(): void;
  previousEditorPage(): void;
  goToEditorPage(page: number): void;
  addRelation(kind: RelationGroupKey, meaningIndex: number): void;
  removeRelation(kind: RelationGroupKey, meaningIndex: number, relationIndex: number): void;
  addRelationSense(kind: RelationGroupKey, meaningIndex: number, relationIndex: number): void;
  removeRelationSense(kind: RelationGroupKey, meaningIndex: number, relationIndex: number, senseIndex: number): void;
  toggleFavourite(id: string): Promise<void>;
  deleteEntry(id: string): Promise<void>;
}
