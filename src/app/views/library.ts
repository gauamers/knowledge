import type { Entry } from '../../domain/types';
import { escapeHtml, labelForPartOfSpeech, shortDate } from '../../domain/format';
import { icon } from '../components/icons';

export function renderLibrary(entries: Entry[]): string {
  const favourites = entries.filter((entry) => entry.favourite).length;
  const verbs = entries.filter((entry) => entry.partOfSpeech === 'verb' || entry.partOfSpeech === 'phrase').length;
  const recent = [...entries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4);
  const recentMarkup = recent.map((entry) =>
    '<button class="recent-row" data-action="open-entry" data-id="' + escapeHtml(entry.id) + '">' +
      '<span class="recent-word">' + escapeHtml(entry.term) + '<small>' + escapeHtml(labelForPartOfSpeech(entry.partOfSpeech)) + '</small></span>' +
      '<span class="recent-date">' + shortDate(entry.updatedAt) + '</span>' +
      icon('arrow', 17) +
    '</button>',
  ).join('');
  return '<section class="page-view library-view">' +
    '<div class="hero-panel">' +
      '<div class="hero-copy">' +
        '<span class="eyebrow">O TEU ESPAÇO LEXICAL</span>' +
        '<h1>Words worth<br><em>keeping.</em></h1>' +
        '<p>Um dicionário construído à tua maneira: significados, exemplos, relações e nuances, organizados numa biblioteca que cresce contigo.</p>' +
        '<button class="button button--accent" data-action="new-entry">' + icon('plus', 18) + ' Adicionar uma entrada</button>' +
      '</div>' +
      '<div class="hero-ornament" aria-hidden="true"><span class="ornament-title">The living lexicon</span><span>A PERSONAL ARCHIVE OF WORDS</span><span>FIELD NOTES · VOL. 01</span></div>' +
      '<div class="hero-foot"><span>PERSONAL LEXICON</span><span>EST. 2026</span></div>' +
    '</div>' +
    '<div class="stats-grid">' +
      '<article class="stat-card"><span class="stat-label">ENTRADAS</span><strong>' + entries.length + '</strong><small>na tua biblioteca</small></article>' +
      '<article class="stat-card"><span class="stat-label">FAVORITAS</span><strong>' + favourites + '</strong><small>marcadas para rever</small></article>' +
      '<article class="stat-card"><span class="stat-label">VERBOS & EXPRESSÕES</span><strong>' + verbs + '</strong><small>unidades verbais</small></article>' +
      '<article class="stat-card stat-card--accent"><span class="stat-label">ARMAZENAMENTO</span><strong>100%</strong><small>privado neste dispositivo</small></article>' +
    '</div>' +
    '<div class="section-heading"><div><span class="eyebrow">CONTINUA A CONSTRUIR</span><h2>A tua biblioteca</h2></div><button class="text-link" data-action="nav" data-view="dictionary">Ver todas as entradas ' + icon('arrow', 16) + '</button></div>' +
    '<div class="library-grid">' +
      '<button class="library-card library-card--rose" data-action="filter-pos" data-pos="verb"><span class="card-index">01 / VERBS</span><strong>Verbs &<br>expressions</strong><span>Acções, phrasal verbs e padrões de uso</span><i>' + icon('arrow', 19) + '</i></button>' +
      '<button class="library-card library-card--gold" data-action="filter-pos" data-pos="adjective"><span class="card-index">02 / ADJECTIVES</span><strong>Adjectives</strong><span>Nuance, intensidade e precisão descritiva</span><i>' + icon('arrow', 19) + '</i></button>' +
      '<button class="library-card library-card--sage" data-action="filter-pos" data-pos="phrase"><span class="card-index">03 / EXPRESSIONS</span><strong>Expressions</strong><span>Unidades lexicais com significado próprio</span><i>' + icon('arrow', 19) + '</i></button>' +
    '</div>' +
    '<div class="section-heading section-heading--compact"><div><span class="eyebrow">ACTIVIDADE RECENTE</span><h2>Últimas alterações</h2></div><span class="subtle-count">' + entries.length + ' entradas no total</span></div>' +
    '<div class="recent-list">' + (recentMarkup || '<p class="empty-state">A tua biblioteca está pronta para receber a primeira palavra.</p>') + '</div>' +
  '</section>';
}
