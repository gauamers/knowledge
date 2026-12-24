import { describe, expect, it } from 'vitest';
import type { EntryDraft } from '../../domain/types';
import { renderEditor } from './editor';

const draft: EntryDraft = {
  term: 'to die',
  pronunciation: '/daɪ/',
  language: 'en-CA',
  partOfSpeech: 'verb',
  level: '',
  definitions: [{
    id: 'meaning-1',
    text: 'To stop living.',
    examples: [],
    synonyms: [],
    antonyms: [],
    phrasalVerbs: [],
    expressions: [],
    collocations: [],
    wordFamily: [],
  }],
  inflections: [],
  collocations: [],
  phrases: [],
  wordFamily: [],
  register: '',
  notes: '',
  tags: [],
};

describe('Deep Study editor layout', () => {
  it('keeps secondary actions in the overflow menu and optional content folded', () => {
    const html = renderEditor({
      draft,
      collections: [],
      collectionIds: [],
      writingDirection: 'auto',
      format: 'monograph',
    });
    expect(html).toContain('editor-overflow-menu');
    expect(html).toContain('data-action="add-meaning"');
    expect(html).toContain('data-action="open-editor-organization"');
    expect(html).toContain('Return to dictionary');
    expect(html).toContain('word-optional-details');
    expect(html).toContain('meaning-optional-details');
    expect(html).toContain('editor-relation-library');
    expect(html).not.toContain('add-meaning-button');
  });

  it('keeps the form submit action connected to the sticky app footer and overflow menu', () => {
    const html = renderEditor({
      draft,
      collections: [],
      collectionIds: [],
      writingDirection: 'auto',
      format: 'monograph',
    });
    expect(html).toContain('id="lexora-entry-form"');
    expect(html).toContain('form="lexora-entry-form"');
    expect(html).toContain('editor-footer--app');
  });
});
