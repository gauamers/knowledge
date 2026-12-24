import type { Entry } from '../../domain/types';
import { escapeHtml, labelForPartOfSpeech } from '../../domain/format';
import { icon } from '../components/icons';

export function renderExercises(entry?: Entry, revealed = false, writingDirection: 'auto' | 'ltr' | 'rtl' = 'auto'): string {
  if (!entry) {
    return '<section class="page-view"><div class="page-intro"><div><span class="eyebrow">ACTIVE RECALL</span><h1>Practice<span class="accent-dot">.</span></h1><p>Strengthen the vocabulary you have collected.</p></div></div><div class="empty-panel"><span class="empty-symbol">✦</span><h2>Not enough flashcards yet</h2><p>Add at least one entry with a definition to start practising.</p><button class="button button--accent" data-action="nav" data-view="dictionary">Open dictionary</button></div></section>';
  }
  return '<section class="page-view exercises-view">' +
    '<div class="page-intro"><div><span class="eyebrow">ACTIVE RECALL</span><h1>Practice<span class="accent-dot">.</span></h1><p>Try to recall the meaning before revealing it.</p></div><span class="practice-counter">CARD 01 <b>·</b> RANDOM</span></div>' +
    '<div class="flashcard ' + (revealed ? 'is-revealed' : '') + '">' +
      '<div class="flashcard-top"><span>' + escapeHtml(labelForPartOfSpeech(entry.partOfSpeech)) + '</span><bdi dir="ltr">' + escapeHtml(entry.language) + '</bdi></div>' +
      '<div class="flashcard-body"><span class="flashcard-label">' + (revealed ? 'MEANING' : 'ACTIVE RECALL') + '</span><h2><bdi class="lexical-text" dir="' + writingDirection + '">' + (revealed ? escapeHtml(entry.definitions[0].text) : escapeHtml(entry.term)) + '</bdi></h2>' +
      (revealed ? '<p class="flashcard-example"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(entry.definitions[0].examples[0]?.text ?? '') + '</bdi></p>' : '<p class="flashcard-hint">Try to recall the definition before revealing the answer.</p>') +
      '</div><div class="flashcard-bottom">' + (revealed ? '<button class="button button--accent" data-action="next-card">' + icon('arrow', 18) + ' Next word</button>' : '<button class="button button--accent" data-action="reveal-answer">Reveal definition</button>') + '</div>' +
    '</div><p class="practice-note">Practice uses your own entries. There are no artificial scores or third-party content.</p>' +
  '</section>';
}
