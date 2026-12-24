import { LexoraRepository } from './repository';
import type { LexoraStore } from './ports/lexora-store';

/** Composition root: replace this factory to swap persistence without changing features. */
export function createLexoraStore(): LexoraStore {
  return new LexoraRepository();
}
