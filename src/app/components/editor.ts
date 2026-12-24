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
  ['noun', 'Substantivo'], ['verb', 'Verbo'], ['adjective', 'Adjectivo'], ['adverb', 'Advérbio'],
  ['pronoun', 'Pronome'], ['preposition', 'Preposição'], ['conjunction', 'Conjunção'],
  ['interjection', 'Interjeição'], ['phrase', 'Expressão'], ['other', 'Outro'],
];
const languages = [
  ['en-CA', 'English · Canada'], ['pt-BR', 'Português · Brasil'], ['es-MX', 'Español · México'],
  ['ru', 'Русский'], ['ar', 'العربية'], ['he', 'עברית'], ['hi', 'हिन्दी'], ['zh-Hans', '中文 · 简体'],
  ['zh-Hant', '中文 · 繁體'], ['ja', '日本語'], ['ko', '한국어'], ['el', 'Ελληνικά'], ['uk', 'Українська'],
];

function options(items: string[][], selected: string): string {
  return items.map(([value, label]) => '<option value="' + value + '"' + (value === selected ? ' selected' : '') + '>' + label + '</option>').join('');
}

function meaningCard(definition: EntryDraft['definitions'][number], index: number, total: number, writingDirection: WritingDirection): string {
  const examples = definition.examples.map((item) => item.text + (item.translation ? ' | ' + item.translation : '')).join('\n');
  return '<section class="meaning-editor-card" data-meaning-card>' +
    '<div class="meaning-editor-heading"><span class="meaning-number">' + String(index + 1).padStart(2, '0') + '</span><strong>Significado ' + (index + 1) + '</strong>' +
      (total > 1 ? '<button class="icon-button" type="button" data-action="remove-meaning" data-index="' + index + '" aria-label="Remover significado">' + icon('trash', 16) + '</button>' : '') +
    '</div>' +
    '<label class="form-field"><span>DEFINIÇÃO <b>*</b></span><textarea dir="' + writingDirection + '" name="meaning-text" required maxlength="12000" rows="3" placeholder="Explica o significado com precisão…">' + escapeHtml(definition.text) + '</textarea></label>' +
    '<label class="form-field"><span>EXEMPLOS <small>UM POR LINHA · FRASE | TRADUÇÃO OPCIONAL</small></span><textarea dir="' + writingDirection + '" name="meaning-examples" rows="3" placeholder="A natural example in context. | Uma tradução natural.">' + escapeHtml(examples) + '</textarea></label>' +
    '<div class="form-columns">' +
      '<label class="form-field"><span>SINÓNIMOS <small>TERMO | NUANCE OPCIONAL</small></span><textarea dir="' + writingDirection + '" name="meaning-synonyms" rows="3" placeholder="forsaken | mais intenso">' + escapeHtml(definition.synonyms.map((item) => item.term + (item.nuance ? ' | ' + item.nuance : '')).join('\n')) + '</textarea></label>' +
      '<label class="form-field"><span>ANTÓNIMOS <small>TERMO | NUANCE OPCIONAL</small></span><textarea dir="' + writingDirection + '" name="meaning-antonyms" rows="3" placeholder="supported | ideia oposta">' + escapeHtml(definition.antonyms.map((item) => item.term + (item.nuance ? ' | ' + item.nuance : '')).join('\n')) + '</textarea></label>' +
    '</div>' +
    '<div class="form-columns">' +
      '<label class="form-field"><span>CONTEXTO DE USO</span><input dir="' + writingDirection + '" name="meaning-context" value="' + escapeHtml(definition.context ?? '') + '" placeholder="Quando, onde ou em que situação é usado"></label>' +
      '<label class="form-field"><span>REGISTO</span><input dir="' + writingDirection + '" name="meaning-register" value="' + escapeHtml(definition.register ?? '') + '" placeholder="Formal, informal, literary…"></label>' +
    '</div>' +
  '</section>';
}

export function renderEditor(optionsValue: EditorOptions): string {
  const draft = optionsValue.draft;
  const title = optionsValue.existing ? 'Editar entrada' : 'Nova entrada lexical';
  const groupChoices = optionsValue.collections.length
    ? optionsValue.collections.map((collection) =>
        '<label class="collection-choice"><input type="checkbox" name="collectionIds" value="' + escapeHtml(collection.id) + '"' +
        (optionsValue.collectionIds.includes(collection.id) ? ' checked' : '') + '><span>' + escapeHtml(collection.name) + '</span></label>',
      ).join('')
    : '<p class="collection-assignment__empty">Cria um dicionário na biblioteca para organizar esta entrada.</p>';

  return '<div class="modal-scrim" data-action="close-modal">' +
    '<section class="editor-dialog" role="dialog" aria-modal="true" aria-labelledby="editor-title" data-stop-close>' +
      '<header class="editor-header"><div><span class="eyebrow">LEXORA · EDITOR LEXICAL</span><h2 id="editor-title">' + title + '</h2><p>Uma entrada bem construída separa significados, contextos e relações.</p></div><button class="icon-button" data-action="close-modal" type="button" aria-label="Fechar">' + icon('close', 21) + '</button></header>' +
      '<form data-form="entry" class="entry-form" novalidate>' +
        '<section class="form-section"><div class="form-section-heading"><span>01</span><div><h3>Identidade lexical</h3><p>O termo e a sua classificação.</p></div></div>' +
          '<div class="form-columns form-columns--identity">' +
            '<label class="form-field form-field--wide"><span>PALAVRA OU EXPRESSÃO <b>*</b></span><input dir="' + optionsValue.writingDirection + '" name="term" required maxlength="1200" value="' + escapeHtml(draft.term) + '" placeholder="e.g. to die"></label>' +
            '<label class="form-field"><span>PRONÚNCIA</span><input dir="' + optionsValue.writingDirection + '" name="pronunciation" maxlength="640" value="' + escapeHtml(draft.pronunciation) + '" placeholder="/daɪ/"></label>' +
          '</div>' +
          '<div class="form-columns">' +
            '<label class="form-field"><span>CLASSE GRAMATICAL <b>*</b></span><select name="partOfSpeech">' + options(parts, draft.partOfSpeech) + '</select></label>' +
            '<label class="form-field"><span>IDIOMA DO TERMO · CÓDIGO BCP 47</span><input name="language" type="text" dir="ltr" list="lexora-editor-languages" maxlength="35" value="' + escapeHtml(draft.language) + '" placeholder="ru, ar, zh-Hans, hi…"><datalist id="lexora-editor-languages">' + options(languages, draft.language) + '</datalist><small>Código de idioma livre; a lista é apenas uma sugestão.</small></label>' +
            '<label class="form-field"><span>NÍVEL</span><select name="level"><option value="">Não definido</option>' + options([['A1','A1'],['A2','A2'],['B1','B1'],['B2','B2'],['C1','C1'],['C2','C2'],['Native','Nativo']], draft.level) + '</select></label>' +
          '</div>' +
        '</section>' +
        '<section class="form-section"><div class="form-section-heading"><span>02</span><div><h3>Significados & evidências</h3><p>Regista cada acepção separadamente. Exemplos e relações pertencem ao significado a que realmente se aplicam.</p></div></div>' +
          '<div class="meaning-editor-list">' + draft.definitions.map((item, index) => meaningCard(item, index, draft.definitions.length, optionsValue.writingDirection)).join('') + '</div>' +
          '<button class="button button--quiet add-meaning-button" type="button" data-action="add-meaning">' + icon('plus', 17) + ' Acrescentar outro significado</button>' +
        '</section>' +
        '<section class="form-section"><div class="form-section-heading"><span>03</span><div><h3>Organização & estrutura</h3><p>Escolhe os dicionários aos quais esta entrada pertence.</p></div></div>' +
          '<div class="collection-assignment">' + groupChoices + '</div>' +
          '<div class="form-columns form-columns--lexical">' +
            '<label class="form-field"><span>FLEXÕES / FORMAS <small>UMA POR LINHA</small></span><textarea dir="' + optionsValue.writingDirection + '" name="inflections" rows="3" placeholder="base form&#10;past simple&#10;past participle">' + escapeHtml(draft.inflections.join('\n')) + '</textarea></label>' +
            '<label class="form-field"><span>COLOCAÇÕES <small>UMA POR LINHA</small></span><textarea dir="' + optionsValue.writingDirection + '" name="collocations" rows="3" placeholder="strong evidence&#10;deeply concerned">' + escapeHtml(draft.collocations.join('\n')) + '</textarea></label>' +
            '<label class="form-field"><span>EXPRESSÕES RELACIONADAS <small>UMA POR LINHA</small></span><textarea dir="' + optionsValue.writingDirection + '" name="phrases" rows="3" placeholder="phrasal verbs, idioms…">' + escapeHtml(draft.phrases.join('\n')) + '</textarea></label>' +
            '<label class="form-field"><span>FAMÍLIA LEXICAL <small>UMA POR LINHA</small></span><textarea dir="' + optionsValue.writingDirection + '" name="wordFamily" rows="3" placeholder="derive, derivation, derivative…">' + escapeHtml(draft.wordFamily.join('\n')) + '</textarea></label>' +
          '</div>' +
        '</section>' +
        '<section class="form-section"><div class="form-section-heading"><span>04</span><div><h3>Notas editoriais</h3><p>Nuances, restrições, falsos cognatos e observações próprias.</p></div></div>' +
          '<div class="form-columns">' +
            '<label class="form-field"><span>REGISTO GERAL</span><input dir="' + optionsValue.writingDirection + '" name="register" value="' + escapeHtml(draft.register) + '" placeholder="neutral, formal, colloquial…"></label>' +
            '<label class="form-field"><span>ETIQUETAS <small>SEPARADAS POR LINHA</small></span><textarea dir="' + optionsValue.writingDirection + '" name="tags" rows="2" placeholder="academic&#10;phrasal verbs">' + escapeHtml(draft.tags.join('\n')) + '</textarea></label>' +
          '</div>' +
          '<label class="form-field"><span>NOTAS DE USO</span><textarea dir="' + optionsValue.writingDirection + '" name="notes" rows="4" placeholder="Diferenças subtis, limitações, erros frequentes e lembretes…">' + escapeHtml(draft.notes) + '</textarea></label>' +
        '</section>' +
        '<footer class="editor-footer"><span><b>*</b> Campos obrigatórios · Guardado apenas neste dispositivo</span><div><button class="button button--quiet" type="button" data-action="close-modal">Cancelar</button><button class="button button--accent" type="submit">' + icon('check', 17) + ' Guardar entrada</button></div></footer>' +
      '</form>' +
    '</section>' +
  '</div>';
}
