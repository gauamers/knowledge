import { escapeHtml } from '../../domain/format';
import { icon } from './icons';

export interface CustomSelectOption {
  value: string;
  label: string;
}

export interface CustomSelectOptions {
  id: string;
  value: string;
  options: readonly CustomSelectOption[];
  name?: string;
  label: string;
  attributes?: string;
  className?: string;
}

export function renderCustomSelect(config: CustomSelectOptions): string {
  const selected = config.options.find((option) => option.value === config.value) ?? config.options[0];
  if (!selected) return '';

  const nativeOptions = config.options.map((option) =>
    '<option value="' + escapeHtml(option.value) + '"' + (option.value === selected.value ? ' selected' : '') + '>' +
      escapeHtml(option.label) + '</option>',
  ).join('');

  const menuOptions = config.options.map((option) =>
    '<button class="custom-select__option' + (option.value === selected.value ? ' is-selected' : '') + '" type="button" role="option" aria-selected="' + (option.value === selected.value ? 'true' : 'false') + '" data-action="choose-custom-select" data-value="' + escapeHtml(option.value) + '">' +
      '<span>' + escapeHtml(option.label) + '</span>' +
      '<span class="custom-select__option-mark">' + icon('check', 16) + '</span>' +
    '</button>',
  ).join('');

  return '<div class="custom-select ' + escapeHtml(config.className ?? '') + '">' +
    '<select class="custom-select__native" id="' + escapeHtml(config.id) + '"' +
      (config.name ? ' name="' + escapeHtml(config.name) + '"' : '') + ' ' + (config.attributes ?? '') +
      ' tabindex="-1" aria-hidden="true">' + nativeOptions + '</select>' +
    '<details class="custom-select__details">' +
      '<summary class="custom-select__trigger" aria-label="' + escapeHtml(config.label) + '">' +
        '<span class="custom-select__value">' + escapeHtml(selected.label) + '</span>' +
        '<span class="custom-select__chevron">' + icon('chevron-down', 17) + '</span>' +
      '</summary>' +
      '<div class="custom-select__menu" role="listbox" aria-label="' + escapeHtml(config.label) + '">' + menuOptions + '</div>' +
    '</details>' +
  '</div>';
}
