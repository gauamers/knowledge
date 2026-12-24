import { describe, expect, it } from 'vitest';
import { DEFAULT_APP_SETTINGS } from '../../domain/defaults';
import { createBlankDraft } from './app-state';

describe('new lexical drafts', () => {
  it('does not assume every new word is a verb', () => {
    expect(createBlankDraft(DEFAULT_APP_SETTINGS).partOfSpeech).toBe('unspecified');
  });
});
