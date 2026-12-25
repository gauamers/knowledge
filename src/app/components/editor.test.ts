import { describe, expect, it } from 'vitest';
import type { EntryDraft } from '../../domain/types';
import { DEFAULT_PART_OF_SPEECH_OPTIONS } from '../../domain/defaults';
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

const shared = {
  draft,
  collections: [],
  collectionIds: [],
  writingDirection: 'auto' as const,
  format: 'monograph' as const,
  partOfSpeechOptions: DEFAULT_PART_OF_SPEECH_OPTIONS,
};

describe('paged Deep Study editor', () => {
  it('starts with the headword and hides all manual language-tag controls', () => {
    const html = renderEditor({ ...shared, currentPage: 0 });
    expect(html).toContain('Start with the word');
    expect(html).toContain('PART OF SPEECH');
    expect(html).toContain('data-select-purpose="headword-part-of-speech"');
    expect(html).toContain('STEP 1 OF 3');
    expect(html).not.toContain('BCP 47');
    expect(html).not.toContain('name="language" type="text"');
  });

  it('shows one meaning on its own page with usage and relationship fields', () => {
    const html = renderEditor({ ...shared, currentPage: 1 });
    expect(html).toContain('Meaning 1');
    expect(html).toContain('A distinct sense of this word');
    expect(html).toContain('name="meaning-context"');
    expect(html).toContain('name="meaning-register"');
    expect(html).toContain('Explore relationships');
    expect(html).toContain('Synonyms');
    expect(html).toContain('Phrasal verbs');
    expect(html).toContain('data-meaning-index="0"');
    expect(html).not.toContain('name="term"');
  });

  it('keeps organisation and Save on the final page', () => {
    const html = renderEditor({
      ...shared,
      currentPage: 2,
      collections: [{
        id: 'dictionary-1',
        name: 'Canadian English',
        description: '',
        colour: 'blue',
        format: 'monograph',
        entryIds: [],
        createdAt: '2026-01-01',
        updatedAt: '2026-01-01',
      }],
      collectionIds: ['dictionary-1'],
      requiredCollectionId: 'dictionary-1',
    });
    expect(html).toContain('Organise this word');
    expect(html).toContain('name="collectionIds" value="dictionary-1" checked disabled');
    expect(html).toContain('Required · current dictionary');
    expect(html).toContain('type="submit">');
    expect(html).toContain('Save entry');
    expect(html).toContain('Back');
  });
});
