import type { Entry } from '../../domain/types';
import { escapeHtml, labelForPartOfSpeech } from '../../domain/format';
import { icon } from '../components/icons';

export function renderExercises(entry?: Entry, revealed = false, writingDirection: 'auto' | 'ltr' | 'rtl' = 'auto'): string {
  if (!entry) {
    return '<section class="page-view"><div class="page-intro"><div><span class="eyebrow">REVISÃO ACTIVA</span><h1>Practice<span class="accent-dot">.</span></h1><p>Consolida o vocabulário que já construíste.</p></div></div><div class="empty-panel"><span class="empty-symbol">✦</span><h2>Ainda não há cartões suficientes</h2><p>Adiciona pelo menos uma entrada com definição para começar a praticar.</p><button class="button button--accent" data-action="nav" data-view="dictionary">Abrir dicionário</button></div></section>';
  }
  return '<section class="page-view exercises-view">' +
    '<div class="page-intro"><div><span class="eyebrow">REVISÃO ACTIVA</span><h1>Practice<span class="accent-dot">.</span></h1><p>Recupera o significado antes de o consultar.</p></div><span class="practice-counter">CARTÃO 01 <b>·</b> ALEATÓRIO</span></div>' +
    '<div class="flashcard ' + (revealed ? 'is-revealed' : '') + '">' +
      '<div class="flashcard-top"><span>' + escapeHtml(labelForPartOfSpeech(entry.partOfSpeech)) + '</span><bdi dir="ltr">' + escapeHtml(entry.language) + '</bdi></div>' +
      '<div class="flashcard-body"><span class="flashcard-label">' + (revealed ? 'SIGNIFICADO' : 'RECUPERAÇÃO ACTIVA') + '</span><h2><bdi class="lexical-text" dir="' + writingDirection + '">' + (revealed ? escapeHtml(entry.definitions[0].text) : escapeHtml(entry.term)) + '</bdi></h2>' +
      (revealed ? '<p class="flashcard-example"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(entry.definitions[0].examples[0]?.text ?? '') + '</bdi></p>' : '<p class="flashcard-hint">Tenta lembrar-te da definição antes de revelar a resposta.</p>') +
      '</div><div class="flashcard-bottom">' + (revealed ? '<button class="button button--accent" data-action="next-card">' + icon('arrow', 18) + ' Próxima palavra</button>' : '<button class="button button--accent" data-action="reveal-answer">Revelar definição</button>') + '</div>' +
    '</div><p class="practice-note">A prática utiliza as tuas próprias entradas. Não existe uma pontuação artificial nem conteúdo de terceiros.</p>' +
  '</section>';
}
