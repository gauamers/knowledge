import { escapeHtml } from '../../domain/format';

export const COMMON_LANGUAGE_TAGS: ReadonlyArray<readonly [string, string]> = [
  ['en-CA', 'English · Canada'],
  ['en-US', 'English · United States'],
  ['en-GB', 'English · United Kingdom'],
  ['pt-BR', 'Português · Brasil'],
  ['es-MX', 'Español · México'],
  ['fr-CA', 'Français · Canada'],
  ['de', 'Deutsch'],
  ['ru', 'Русский'],
  ['ar', 'العربية'],
  ['he', 'עברית'],
  ['hi', 'हिन्दी'],
  ['zh-Hans', '中文 · 简体'],
  ['zh-Hant', '中文 · 繁體'],
  ['ja', '日本語'],
  ['ko', '한국어'],
];

export function renderLanguageTagPicker(inputId: string): string {
  return '<details class="language-tag-picker"><summary>Common language tags</summary>' +
    '<div class="language-tag-picker__menu">' +
      COMMON_LANGUAGE_TAGS.map(([value, label]) =>
        '<button type="button" data-action="fill-language-tag" data-target="' + escapeHtml(inputId) + '" data-value="' + escapeHtml(value) + '">' +
          '<span>' + escapeHtml(label) + '</span><code>' + escapeHtml(value) + '</code>' +
        '</button>',
      ).join('') +
    '</div></details>';
}
