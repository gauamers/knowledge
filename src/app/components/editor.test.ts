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
  it('guides a Deep Study entry with visible meaning, usage, and relationship context', () => {
    const html = renderEditor({
      draft,
      collections: [],
      collectionIds: [],
      writingDirection: 'auto',
      format: 'monograph',
    });
    expect(html).toContain('Start with the word');
    expect(html).toContain('Meanings & usage');
    expect(html).toContain('data-action="add-meaning"');
    expect(html).toContain('A distinct sense of this word');
    expect(html).toContain('name="meaning-context"');
    expect(html).toContain('name="meaning-register"');
    expect(html).toContain('field-guidance');
    expect(html).toContain('Explore relationships');
    expect(html).toContain('Synonyms');
    expect(html).toContain('Phrasal verbs');
    expect(html).toContain('Organize this word');
    expect(html).not.toContain('editor-overflow-menu');
  });

  it('keeps Cancel and Save entry available in the fixed editor footer', () => {
    const html = renderEditor({
      draft,
      collections: [],
      collectionIds: [],
      writingDirection: 'auto',
      format: 'monograph',
    });
    expect(html).toContain('id="lexora-entry-form"');
    expect(html).toContain('editor-footer--app');
    expect(html).toContain('type="button" data-action="close-modal">Cancel</button>');
    expect(html).toContain('type="submit">');
    expect(html).toContain('Save entry');
  });
  it('keeps a newly created word attached to the dictionary that opened its editor', () => {
    const html = renderEditor({
      draft,
      collections: [{ id: 'dictionary-1', name: 'Canadian English', description: '', colour: 'blue', format: 'monograph', entryIds: [], createdAt: '2026-01-01', updatedAt: '2026-01-01' }],
      collectionIds: ['dictionary-1'],
      requiredCollectionId: 'dictionary-1',
      writingDirection: 'auto',
      format: 'monograph',
    });
    expect(html).toContain('name="collectionIds" value="dictionary-1" checked disabled');
    expect(html).toContain('Required · current dictionary');
  });

});
