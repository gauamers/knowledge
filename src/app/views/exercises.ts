import type { Entry } from '../../domain/types';
import { escapeHtml, labelForPartOfSpeech } from '../../domain/format';
import { icon } from '../components/icons';

export function renderExercises(entry?: Entry, revealed = false, writingDirection: 'auto' | 'ltr' | 'rtl' = 'auto'): string {
  if (!entry) {
    return '<section class="page-view">' +
      '<div class="page-intro"><div><span class="eyebrow">ACTIVE RECALL</span><h1>Practice<span class="accent-dot">.</span></h1><p>Strengthen the vocabulary you have collected.</p></div></div>' +
      '<div class="empty-panel practice-empty-state"><span class="empty-symbol">' + icon('spark', 25) + '</span><h2>Nothing to practise yet</h2><p>Add a word with a definition to create your first active-recall card. Practice will use the entries in your own library.</p><button class="button button--accent" data-action="nav" data-view="dictionary">' + icon('plus', 16) + ' Add a word</button></div>' +
    '</section>';
  }

  const meaning = entry.definitions[0];
  const example = meaning?.examples[0]?.text;

  return '<section class="page-view exercises-view">' +
    '<div class="page-intro"><div><span class="eyebrow">ACTIVE RECALL</span><h1>Practice<span class="accent-dot">.</span></h1><p>Try to remember the meaning before you reveal it.</p></div><span class="practice-counter">YOUR SAVED WORDS</span></div>' +
    '<div class="flashcard ' + (revealed ? 'is-revealed' : '') + '">' +
      '<div class="flashcard-top"><span>' + escapeHtml(labelForPartOfSpeech(entry.partOfSpeech)) + '</span><bdi dir="ltr">' + escapeHtml(entry.language) + '</bdi></div>' +
      '<div class="flashcard-body"><span class="flashcard-label">' + (revealed ? 'MEANING' : 'RECALL THE MEANING') + '</span><h2><bdi class="lexical-text" dir="' + writingDirection + '">' + (revealed ? escapeHtml(meaning?.text ?? '') : escapeHtml(entry.term)) + '</bdi></h2>' +
      (entry.pronunciation ? '<p class="flashcard-pronunciation"><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(entry.pronunciation) + '</bdi></p>' : '') +
      (revealed && example ? '<div class="flashcard-example"><span class="eyebrow">EXAMPLE</span><p><bdi class="lexical-text" dir="' + writingDirection + '">' + escapeHtml(example) + '</bdi></p></div>' : revealed ? '' : '<p class="flashcard-hint">Think of the meaning before revealing it. Try to explain the word in your own words first.</p>') +
      '</div><div class="flashcard-bottom">' + (revealed ? '<button class="button button--accent" data-action="next-card">' + icon('arrow', 18) + ' Next word</button>' : '<button class="button button--accent" data-action="reveal-answer">Reveal meaning</button>') + '</div>' +
    '</div><p class="practice-note">Practice uses your own entries. There are no artificial scores or third-party content.</p>' +
  '</section>';
}
