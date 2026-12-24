import type { AppState, ToastKind } from './app-state';
import type { AppView, Entry } from '../../domain/types';
import type { KnowledgeStore } from '../../data/ports/knowledge-store';
import type { FeatureRegistry } from './feature-registry';

export interface AppRuntime {
  readonly root: HTMLElement;
  readonly state: AppState;
  readonly store: KnowledgeStore;
  readonly features: FeatureRegistry;
  render(preserveFocus?: boolean): void;
  refresh(): Promise<void>;
  notify(message: string, kind?: ToastKind): void;
  navigate(view: AppView): void;
}

export interface FeatureRenderContext {
  readonly state: Readonly<AppState>;
  readonly storageMode: ReturnType<KnowledgeStore['getStorageMode']>;
}

export interface EntryMutationPort {
  openEditor(entry?: Entry): void;
  syncDraftFromForm(): void;
  addMeaning(): void;
  removeMeaning(index: number): void;
  toggleFavourite(id: string): Promise<void>;
  deleteEntry(id: string): Promise<void>;
}
