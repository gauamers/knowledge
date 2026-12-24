import type { Collection, Entry, EntryDraft, WritingDirection } from '../../domain/types';
import { escapeHtml } from '../../domain/format';
import { icon } from './icons';

interface EditorOptions {
  draft: EntryDraft;
  existing?: Entry;
  collections: Collection[];
  collectionIds: string[];
  writingDirection: WritingDirection;
}

const parts = [
  ['noun', 'Noun'], ['verb', 'Verb'], ['adjective', 'Adjective'], ['adverb', 'Adverb'],
  ['pronoun', 'Pronoun'], ['preposition', 'Preposition'], ['conjunction', 'Conjunction'],
  ['interjection', 'Interjection'], ['phrase', 'Phrase'], ['other', 'Other'],
];
const languages = [
  ['en-CA', 'English · Canada'], ['pt-BR', 'Portuguese · Brazil'], ['es-MX', 'Spanish · Mexico'],
  ['ru', 'Русский'], ['ar', 'العربية'], ['he', 'עברית'], ['hi', 'हिन्दी'], ['zh-Hans', '中文 · 简体'],
  ['zh-Hant', '中文 · 繁體'], ['ja', '日本語'], ['ko', '한국어'], ['el', 'Ελληνικά'], ['uk', 'Українська'],
];

function options(items: string[][], selected: string): string {
  return items.map(([value, label]) => '<option value="' + value + '"' + (value === selected ? ' selected' : '') + '>' + label + '</option>').join('');
}

function meaningCard(definition: EntryDraft['definitions'][number], index: number, total: number, writingDirection: WritingDirection): string {
  const examples = definition.examples.map((item) => item.text + (item.translation ? ' | ' + item.translation : '')).join('\n');
  return '<section class="meaning-editor-card" data-meaning-card>' +
    '<div class="meaning-editor-heading"><span class="meaning-number">' + String(index + 1).padStart(2, '0') + '</span><strong>Meaning ' + (index + 1) + '</strong>' +
      (total > 1 ? '<button class="icon-button" type="button" data-action="remove-meaning" data-index="' + index + '" aria-label="Remove meaning">' + icon('trash', 16) + '</button>' : '') +
    '</div>' +
    '<label class="form-field"><span>DEFINITION <b>*</b></span><textarea dir="' + writingDirection + '" name="meaning-text" required maxlength="12000" rows="3" placeholder="Explain the meaning precisely…">' + escapeHtml(definition.text) + '</textarea></label>' +
    '<label class="form-field"><span>EXAMPLES <small>ONE PER LINE · SENTENCE | OPTIONAL TRANSLATION</small></span><textarea dir="' + writingDirection + '" name="meaning-examples" rows="3" placeholder="A natural example in context. | A natural translation.">' + escapeHtml(examples) + '</textarea></label>' +
    '<div class="form-columns">' +
      '<label class="form-field"><span>SYNONYMS <small>TERM | OPTIONAL NUANCE</small></span><textarea dir="' + writingDirection + '" name="meaning-synonyms" rows="3" placeholder="forsaken | stronger nuance">' + escapeHtml(definition.synonyms.map((item) => item.term + (item.nuance ? ' | ' + item.nuance : '')).join('\n')) + '</textarea></label>' +
      '<label class="form-field"><span>ANTONYMS <small>TERM | OPTIONAL NUANCE</small></span><textarea dir="' + writingDirection + '" name="meaning-antonyms" rows="3" placeholder="supported | opposite idea">' + escapeHtml(definition.antonyms.map((item) => item.term + (item.nuance ? ' | ' + item.nuance : '')).join('\n')) + '</textarea></label>' +
    '</div>' +
    '<div class="form-columns">' +
      '<label class="form-field"><span>USAGE CONTEXT</span><input dir="' + writingDirection + '" name="meaning-context" value="' + escapeHtml(definition.context ?? '') + '" placeholder="When, where, or in what situation it is used"></label>' +
      '<label class="form-field"><span>REGISTER</span><input dir="' + writingDirection + '" name="meaning-register" value="' + escapeHtml(definition.register ?? '') + '" placeholder="Formal, informal, literary…"></label>' +
    '</div>' +
  '</section>';
}

export function renderEditor(optionsValue: EditorOptions): string {
  const draft = optionsValue.draft;
  const title = optionsValue.existing ? 'Edit entry' : 'New lexical entry';
  const groupChoices = optionsValue.collections.length
    ? optionsValue.collections.map((collection) =>
        '<label class="collection-choice"><input type="checkbox" name="collectionIds" value="' + escapeHtml(collection.id) + '"' +
        (optionsValue.collectionIds.includes(collection.id) ? ' checked' : '') + '><span>' + escapeHtml(collection.name) + '</span></label>',
      ).join('')
    : '<p class="collection-assignment__empty">Create a dictionary in your library to organize this entry.</p>';

  return '<div class="modal-scrim" data-action="close-modal">' +
    '<section class="editor-dialog" role="dialog" aria-modal="true" aria-labelledby="editor-title" data-stop-close>' +
      '<header class="editor-header"><div><span class="eyebrow">LEXORA · LEXICAL EDITOR</span><h2 id="editor-title">' + title + '</h2><p>A well-crafted entry separates meanings, contexts, and relationships.</p></div><button class="icon-button" data-action="close-modal" type="button" aria-label="Close">' + icon('close', 21) + '</button></header>' +
      '<form data-form="entry" class="entry-form" novalidate>' +
        '<section class="form-section"><div class="form-section-heading"><span>01</span><div><h3>Lexical identity</h3><p>The headword and its classification.</p></div></div>' +
          '<div class="form-columns form-columns--identity">' +
            '<label class="form-field form-field--wide"><span>HEADWORD OR EXPRESSION <b>*</b></span><input dir="' + optionsValue.writingDirection + '" name="term" required maxlength="1200" value="' + escapeHtml(draft.term) + '" placeholder="e.g. to die"></label>' +
            '<label class="form-field"><span>PRONUNCIATION</span><input dir="' + optionsValue.writingDirection + '" name="pronunciation" maxlength="640" value="' + escapeHtml(draft.pronunciation) + '" placeholder="/daɪ/"></label>' +
          '</div>' +
          '<div class="form-columns">' +
            '<label class="form-field"><span>PART OF SPEECH <b>*</b></span><select name="partOfSpeech">' + options(parts, draft.partOfSpeech) + '</select></label>' +
            '<label class="form-field"><span>ENTRY LANGUAGE · BCP 47 TAG</span><input name="language" type="text" dir="ltr" list="lexora-editor-languages" maxlength="35" value="' + escapeHtml(draft.language) + '" placeholder="ru, ar, zh-Hans, hi…"><datalist id="lexora-editor-languages">' + options(languages, draft.language) + '</datalist><small>Any valid language tag; suggestions are optional.</small></label>' +
            '<label class="form-field"><span>LEVEL</span><select name="level"><option value="">Not set</option>' + options([['A1','A1'],['A2','A2'],['B1','B1'],['B2','B2'],['C1','C1'],['C2','C2'],['Native','Native']], draft.level) + '</select></label>' +
          '</div>' +
        '</section>' +
        '<section class="form-section"><div class="form-section-heading"><span>02</span><div><h3>Meanings & evidence</h3><p>Record each sense separately. Examples and lexical relationships belong to the sense they actually describe.</p></div></div>' +
          '<div class="meaning-editor-list">' + draft.definitions.map((item, index) => meaningCard(item, index, draft.definitions.length, optionsValue.writingDirection)).join('') + '</div>' +
          '<button class="button button--quiet add-meaning-button" type="button" data-action="add-meaning">' + icon('plus', 17) + ' Add another meaning</button>' +
        '</section>' +
        '<section class="form-section"><div class="form-section-heading"><span>03</span><div><h3>Organization & structure</h3><p>Choose which dictionaries this entry belongs to.</p></div></div>' +
          '<div class="collection-assignment">' + groupChoices + '</div>' +
          '<div class="form-columns form-columns--lexical">' +
            '<label class="form-field"><span>INFLECTIONS / FORMS <small>ONE PER LINE</small></span><textarea dir="' + optionsValue.writingDirection + '" name="inflections" rows="3" placeholder="base form&#10;past simple&#10;past participle">' + escapeHtml(draft.inflections.join('\n')) + '</textarea></label>' +
            '<label class="form-field"><span>COLLOCATIONS <small>ONE PER LINE</small></span><textarea dir="' + optionsValue.writingDirection + '" name="collocations" rows="3" placeholder="strong evidence&#10;deeply concerned">' + escapeHtml(draft.collocations.join('\n')) + '</textarea></label>' +
            '<label class="form-field"><span>RELATED EXPRESSIONS <small>ONE PER LINE</small></span><textarea dir="' + optionsValue.writingDirection + '" name="phrases" rows="3" placeholder="phrasal verbs, idioms…">' + escapeHtml(draft.phrases.join('\n')) + '</textarea></label>' +
            '<label class="form-field"><span>WORD FAMILY <small>ONE PER LINE</small></span><textarea dir="' + optionsValue.writingDirection + '" name="wordFamily" rows="3" placeholder="derive, derivation, derivative…">' + escapeHtml(draft.wordFamily.join('\n')) + '</textarea></label>' +
          '</div>' +
        '</section>' +
        '<section class="form-section"><div class="form-section-heading"><span>04</span><div><h3>Editorial notes</h3><p>Nuances, restrictions, false friends, and personal notes.</p></div></div>' +
          '<div class="form-columns">' +
            '<label class="form-field"><span>GENERAL REGISTER</span><input dir="' + optionsValue.writingDirection + '" name="register" value="' + escapeHtml(draft.register) + '" placeholder="neutral, formal, colloquial…"></label>' +
            '<label class="form-field"><span>TAGS <small>ONE PER LINE</small></span><textarea dir="' + optionsValue.writingDirection + '" name="tags" rows="2" placeholder="academic&#10;phrasal verbs">' + escapeHtml(draft.tags.join('\n')) + '</textarea></label>' +
          '</div>' +
          '<label class="form-field"><span>USAGE NOTES</span><textarea dir="' + optionsValue.writingDirection + '" name="notes" rows="4" placeholder="Subtle distinctions, limitations, common mistakes, and reminders…">' + escapeHtml(draft.notes) + '</textarea></label>' +
        '</section>' +
        '<footer class="editor-footer"><span><b>*</b> Required fields · Stored on this device only</span><div><button class="button button--quiet" type="button" data-action="close-modal">Cancel</button><button class="button button--accent" type="submit">' + icon('check', 17) + ' Save entry</button></div></footer>' +
      '</form>' +
    '</section>' +
  '</div>';
}
