import type { Entry, PartOfSpeech } from '../../domain/types';
import { escapeHtml, firstGrapheme, labelForPartOfSpeech } from '../../domain/format';
import { icon } from '../components/icons';

interface DictionaryOptions {
  entries: Entry[];
  query: string;
  partOfSpeech: PartOfSpeech | 'all';
  favouritesOnly: boolean;
  collectionName?: string;
  writingDirection?: 'auto' | 'ltr' | 'rtl';
}

export function renderDictionary(options: DictionaryOptions): string {
  const entries = options.entries;
  const primaryLocale = entries.find((entry) => entry.language && entry.language !== 'other')?.language;
  const groups = entries.reduce<Record<string, Entry[]>>((result, entry) => {
    let initial = firstGrapheme(entry.term.trim());
    try { initial = primaryLocale ? initial.toLocaleUpperCase(primaryLocale) : initial.toLocaleUpperCase(); } catch { initial = initial.toLocaleUpperCase(); }
    initial = initial || '#';
    (result[initial] ??= []).push(entry);
    return result;
  }, {});
  let collator: Intl.Collator;
  try { collator = new Intl.Collator(primaryLocale, { sensitivity: 'base', numeric: true }); }
  catch { collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true }); }
  const letters = Object.keys(groups).sort(collator.compare);
  const select = (value: string, label: string, selected: string) =>
    '<option value="' + value + '"' + (selected === value ? ' selected' : '') + '>' + label + '</option>';
  const rows = letters.map((letter) =>
    '<div class="letter-group"><div class="letter-marker"><span>' + escapeHtml(letter) + '</span><i></i></div>' +
    groups[letter].map((entry) =>
      '<article class="dictionary-row">' +
        '<button class="dictionary-main" data-action="open-entry" data-id="' + escapeHtml(entry.id) + '">' +
          '<strong><bdi class="lexical-text" dir="' + (options.writingDirection ?? 'auto') + '">' + escapeHtml(entry.term) + '</bdi></strong>' +
          '<span class="entry-meta"><bdi class="lexical-text" dir="' + (options.writingDirection ?? 'auto') + '">' + escapeHtml(entry.pronunciation || 'pronúncia não definida') + '</bdi> <b>·</b> ' + escapeHtml(labelForPartOfSpeech(entry.partOfSpeech)) + ' <b>·</b> <bdi dir="ltr">' + escapeHtml(entry.language) + '</bdi></span>' +
          '<span class="entry-preview"><bdi class="lexical-text" dir="' + (options.writingDirection ?? 'auto') + '">' + escapeHtml(entry.definitions[0]?.text ?? '') + '</bdi></span>' +
        '</button>' +
        '<button class="icon-button favourite-button ' + (entry.favourite ? 'is-active' : '') + '" data-action="toggle-favourite" data-id="' + escapeHtml(entry.id) + '" aria-label="' + (entry.favourite ? 'Remover dos favoritos' : 'Adicionar aos favoritos') + '">' + icon('heart', 18) + '</button>' +
      '</article>',
    ).join('') + '</div>',
  ).join('');
  return '<section class="page-view dictionary-view">' +
    '<div class="page-intro"><div><button class="back-link" data-action="nav" data-view="library">' + icon('back', 16) + ' Os teus dicionários</button><span class="eyebrow">ÍNDICE LEXICAL</span><h1>' + escapeHtml(options.collectionName || 'Todos os termos') + '<span class="accent-dot">.</span></h1><p>' + (options.collectionName ? 'Entradas pertencentes a este dicionário.' : 'Uma visão pesquisável de tudo o que guardaste.') + '</p></div><button class="button button--accent" data-action="new-entry">' + icon('plus', 18) + ' Nova entrada</button></div>' +
    '<div class="dictionary-toolbar">' +
      '<label class="search-field search-field--wide">' + icon('search', 19) + '<input data-focus="dictionary-search" data-search-input="true" type="search" placeholder="Pesquisar palavras, definições, exemplos…" value="' + escapeHtml(options.query) + '" autocomplete="off" dir="auto"><kbd>⌕</kbd></label>' +
      '<label class="select-field"><span>CLASSE</span><select data-filter-pos="true">' +
        select('all', 'Todas as classes', options.partOfSpeech) +
        select('noun', 'Substantivos', options.partOfSpeech) +
        select('verb', 'Verbos', options.partOfSpeech) +
        select('adjective', 'Adjectivos', options.partOfSpeech) +
        select('adverb', 'Advérbios', options.partOfSpeech) +
        select('phrase', 'Expressões', options.partOfSpeech) +
        select('other', 'Outras', options.partOfSpeech) +
      '</select></label>' +
      '<button class="filter-chip ' + (options.favouritesOnly ? 'is-active' : '') + '" data-action="toggle-favourites-filter">' + icon('heart', 16) + ' Favoritas</button>' +
    '</div>' +
    '<div class="results-line"><span>' + entries.length + ' ' + (entries.length === 1 ? 'entrada' : 'entradas') + '</span><span>AGRUPADO POR CARACTERE INICIAL</span></div>' +
    (entries.length ? '<div class="dictionary-index">' + rows + '</div>' : '<div class="empty-panel"><span class="empty-symbol">∅</span><h2>Nenhuma entrada encontrada</h2><p>Este dicionário ainda não tem palavras ou a pesquisa não encontrou correspondências.</p><button class="button button--quiet" data-action="clear-search">Limpar pesquisa</button></div>') +
  '</section>';
}
