import { DictionaryRepository } from './repository';
import type { DictionaryStore } from './ports/lexora-store';

/** Composition root: replace this factory to swap persistence without changing features. */
export function createDictionaryStore(): DictionaryStore {
  return new DictionaryRepository();
}
