import type { Entry } from '../../domain/types';
import { escapeHtml, firstGrapheme, labelForPartOfSpeech } from '../../domain/format';
import { icon } from '../components/icons';

function renderRelationList(items: Entry['definitions'][number]['synonyms'], writingDirection: 'auto' | 'ltr' | 'rtl'): string {
  if (!items.length) return '<span class="muted-inline">Não registado</span>';
  return '<div class="relation-list">' + items.map((item) =>
    '<span class="relation-item"><strong><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(item.term) + '</bdi></strong>' + (item.nuance ? '<small><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(item.nuance) + '</bdi></small>' : '') + '</span>',
  ).join('') + '</div>';
}

export function renderEntry(entry: Entry, writingDirection: 'auto' | 'ltr' | 'rtl' = 'auto'): string {
  const meanings = entry.definitions.map((definition, index) =>
    '<section class="meaning-block">' +
      '<div class="meaning-heading"><span class="meaning-number">' + String(index + 1).padStart(2, '0') + '</span><h2><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(definition.text) + '</bdi></h2></div>' +
      (definition.context ? '<p class="meaning-context"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(definition.context) + '</bdi></p>' : '') +
      (definition.register ? '<span class="register-tag"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(definition.register) + '</bdi></span>' : '') +
      (definition.examples.length ? '<div class="detail-section"><h3>EXEMPLOS EM CONTEXTO</h3><div class="examples-list">' + definition.examples.map((example) =>
        '<blockquote><p><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(example.text) + '</bdi></p>' + (example.translation ? '<small><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(example.translation) + '</bdi></small>' : '') + (example.context ? '<small class="example-context"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(example.context) + '</bdi></small>' : '') + '</blockquote>',
      ).join('') + '</div></div>' : '') +
      '<div class="relations-grid">' +
        '<div class="detail-section"><h3>SINÓNIMOS</h3>' + renderRelationList(definition.synonyms, writingDirection) + '</div>' +
        '<div class="detail-section"><h3>ANTÓNIMOS</h3>' + renderRelationList(definition.antonyms, writingDirection) + '</div>' +
      '</div>' +
    '</section>',
  ).join('');

  const allExtras: Array<[string, string[]]> = [
    ['Flexões', entry.inflections],
    ['Colocações', entry.collocations],
    ['Expressões relacionadas', entry.phrases],
    ['Família lexical', entry.wordFamily],
    ['Etiquetas', entry.tags],
  ];
  const extras = allExtras.filter((item) => item[1].length > 0);
  return '<section class="page-view reader-view">' +
    '<div class="reader-toolbar"><button class="back-link" data-action="nav" data-view="dictionary">' + icon('back', 18) + ' Dicionário</button><div><button class="icon-button ' + (entry.favourite ? 'is-active' : '') + '" data-action="toggle-favourite" data-id="' + escapeHtml(entry.id) + '" aria-label="Favoritar">' + icon('heart', 19) + '</button><button class="icon-button" data-action="edit-entry" data-id="' + escapeHtml(entry.id) + '" aria-label="Editar entrada">' + icon('pencil', 18) + '</button><button class="icon-button" data-action="delete-entry" data-id="' + escapeHtml(entry.id) + '" aria-label="Eliminar entrada">' + icon('trash', 18) + '</button></div></div>' +
    '<article class="reader-page">' +
      '<div class="reader-letter"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(firstGrapheme(entry.term)) + '</bdi><span>◆</span></div>' +
      '<header class="reader-entry-head"><div class="reader-kicker"><bdi dir="ltr">' + escapeHtml(entry.language) + '</bdi> · ' + escapeHtml(entry.level || 'NÍVEL NÃO DEFINIDO') + '</div><h1><bdi class="lexical-text" lang="' + escapeHtml(entry.language) + '" dir="' + writingDirection + '">' + escapeHtml(entry.term) + '</bdi></h1><div class="reader-pronunciation"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(entry.pronunciation || 'Pronúncia não registada') + '</bdi> <i>·</i> <em>' + escapeHtml(labelForPartOfSpeech(entry.partOfSpeech)) + '</em></div></header>' +
      '<div class="reader-rule"></div>' +
      '<div class="reader-meanings">' + meanings + '</div>' +
      (extras.length ? '<section class="reader-extras"><span class="eyebrow">ESTRUTURA LEXICAL</span><div class="extras-grid">' + extras.map((item) =>
        '<div class="extra-block"><h3>' + item[0] + '</h3><div>' + item[1].map((value) => '<span class="soft-chip"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(value) + '</bdi></span>').join('') + '</div></div>',
      ).join('') + '</div></section>' : '') +
      (entry.notes ? '<section class="reader-notes"><span class="eyebrow">NOTAS DE USO</span><p><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(entry.notes) + '</bdi></p></section>' : '') +
      '<footer class="reader-footer"><span>LEXORA · PERSONAL LEXICAL LIBRARY</span><span>ACTUALIZADO ' + escapeHtml(new Date(entry.updatedAt).toLocaleDateString('pt-BR')) + '</span></footer>' +
    '</article>' +
  '</section>';
}
