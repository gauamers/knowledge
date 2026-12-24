import { KnowledgeRepository } from './repository';
import type { KnowledgeStore } from './ports/knowledge-store';

/** Swap this factory to replace local persistence without rewriting app features. */
export function createKnowledgeStore(): KnowledgeStore {
  return new KnowledgeRepository();
}
