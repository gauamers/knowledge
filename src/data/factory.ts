import { LexoraRepository } from './repository';
import type { LexoraStore } from './ports/knowledge-store';

/** Swap this factory to replace local persistence without rewriting app features. */
export function createLexoraStore(): LexoraStore {
  return new LexoraRepository();
}
