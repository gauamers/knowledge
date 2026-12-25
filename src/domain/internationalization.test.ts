import { describe, expect, it } from 'vitest';
import { canonicalLanguageTag, firstGrapheme, graphemeCount, labelForPartOfSpeech, limitGraphemes, normalise } from './format';

describe('international text primitives', () => {
  it('preserves combining marks from scripts where they carry meaning', () => {
    expect(normalise('ёлка')).not.toBe(normalise('елка'));
    expect(normalise('مَرْحَبًا')).not.toBe(normalise('مرحبا'));
    expect(normalise('שלום')).toBe(normalise('שלום'));
  });

  it('matches canonically equivalent composed and decomposed text', () => {
    expect(normalise('café')).toBe(normalise('cafe\u0301'));
  });

  it('accepts valid BCP 47 tags beyond the original built-in language list', () => {
    for (const tag of ['ru', 'ar-EG', 'zh-Hans', 'sr-Latn', 'pa-Arab', 'hi', 'ja']) {
      expect(canonicalLanguageTag(tag)).toBeTruthy();
    }
    expect(canonicalLanguageTag('not a language')).toBeUndefined();
  });

  it('turns unknown grammatical category identifiers into readable labels', () => {
    expect(labelForPartOfSpeech('custom-category')).toBe('Custom Category');
    expect(labelForPartOfSpeech('category_custom')).toBe('Category Custom');
  });

  it('counts and truncates user-perceived graphemes rather than UTF-16 units', () => {
    const familyEmoji = '👨‍👩‍👧‍👦';
    expect(graphemeCount(familyEmoji)).toBe(1);
    expect(limitGraphemes(familyEmoji + 'x', 1)).toBe(familyEmoji);
  });

  it('returns a complete first grapheme for supplementary and combined characters', () => {
    expect(firstGrapheme('👩🏽‍💻notes')).toBe('👩🏽‍💻');
    expect(firstGrapheme('नमस्ते')).toBe('न');
  });
});
