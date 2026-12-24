import type { Entry } from '../../domain/types';
import { escapeHtml, labelForPartOfSpeech } from '../../domain/format';
import { icon } from '../components/icons';

function renderRelationList(items: Entry['definitions'][number]['synonyms']): string {
  if (!items.length) return '<span class="muted-inline">Não registado</span>';
  return '<div class="relation-list">' + items.map((item) =>
    '<span class="relation-item"><strong>' + escapeHtml(item.term) + '</strong>' + (item.nuance ? '<small>' + escapeHtml(item.nuance) + '</small>' : '') + '</span>',
  ).join('') + '</div>';
}

export function renderEntry(entry: Entry): string {
  const meanings = entry.definitions.map((definition, index) =>
    '<section class="meaning-block">' +
      '<div class="meaning-heading"><span class="meaning-number">' + String(index + 1).padStart(2, '0') + '</span><h2>' + escapeHtml(definition.text) + '</h2></div>' +
      (definition.context ? '<p class="meaning-context">' + escapeHtml(definition.context) + '</p>' : '') +
      (definition.register ? '<span class="register-tag">' + escapeHtml(definition.register) + '</span>' : '') +
      (definition.examples.length ? '<div class="detail-section"><h3>EXEMPLOS EM CONTEXTO</h3><div class="examples-list">' + definition.examples.map((example) =>
        '<blockquote><p>' + escapeHtml(example.text) + '</p>' + (example.translation ? '<small>' + escapeHtml(example.translation) + '</small>' : '') + (example.context ? '<small class="example-context">' + escapeHtml(example.context) + '</small>' : '') + '</blockquote>',
      ).join('') + '</div></div>' : '') +
      '<div class="relations-grid">' +
        '<div class="detail-section"><h3>SINÓNIMOS</h3>' + renderRelationList(definition.synonyms) + '</div>' +
        '<div class="detail-section"><h3>ANTÓNIMOS</h3>' + renderRelationList(definition.antonyms) + '</div>' +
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
      '<div class="reader-letter">' + escapeHtml(entry.term.charAt(0).toUpperCase()) + '<span>◆</span></div>' +
      '<header class="reader-entry-head"><div class="reader-kicker">' + escapeHtml(entry.language) + ' · ' + escapeHtml(entry.level || 'NÍVEL NÃO DEFINIDO') + '</div><h1>' + escapeHtml(entry.term) + '</h1><div class="reader-pronunciation">' + escapeHtml(entry.pronunciation || 'Pronúncia não registada') + ' <i>·</i> <em>' + escapeHtml(labelForPartOfSpeech(entry.partOfSpeech)) + '</em></div></header>' +
      '<div class="reader-rule"></div>' +
      '<div class="reader-meanings">' + meanings + '</div>' +
      (extras.length ? '<section class="reader-extras"><span class="eyebrow">ESTRUTURA LEXICAL</span><div class="extras-grid">' + extras.map((item) =>
        '<div class="extra-block"><h3>' + item[0] + '</h3><div>' + item[1].map((value) => '<span class="soft-chip">' + escapeHtml(value) + '</span>').join('') + '</div></div>',
      ).join('') + '</div></section>' : '') +
      (entry.notes ? '<section class="reader-notes"><span class="eyebrow">NOTAS DE USO</span><p>' + escapeHtml(entry.notes) + '</p></section>' : '') +
      '<footer class="reader-footer"><span>LEXORA · PERSONAL LEXICAL LIBRARY</span><span>ACTUALIZADO ' + escapeHtml(new Date(entry.updatedAt).toLocaleDateString('pt-BR')) + '</span></footer>' +
    '</article>' +
  '</section>';
}
