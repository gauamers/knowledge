import { escapeHtml } from '../../domain/format';
import { icon } from './icons';

export interface CustomSelectOption {
  value: string;
  label: string;
  example?: string;
}

export interface CustomSelectOptions {
  id: string;
  value: string;
  options: readonly CustomSelectOption[];
  name?: string;
  label: string;
  attributes?: string;
  className?: string;
  selectPurpose?: string;
}

export function renderCustomSelect(config: CustomSelectOptions): string {
  const selected = config.options.find((option) => option.value === config.value) ?? config.options[0];
  if (!selected) return '';

  const menuId = config.id + '-menu';
  const menuOptions = config.options.map((option, index) =>
    '<button id="' + escapeHtml(config.id + '-option-' + index) + '" data-example="' + escapeHtml(option.example ?? '') + '" class="custom-select__option' + (option.value === selected.value ? ' is-selected' : '') + '" type="button" role="option" aria-selected="' + (option.value === selected.value ? 'true' : 'false') + '" data-action="choose-custom-select" data-value="' + escapeHtml(option.value) + '">' +
      '<span class="custom-select__option-label">' + escapeHtml(option.label) + '</span>' +
      '<span class="custom-select__option-mark" aria-hidden="true">' + icon('check', 16) + '</span>' +
    '</button>',
  ).join('');

  return '<div class="custom-select ' + escapeHtml(config.className ?? '') + '" data-select-purpose="' + escapeHtml(config.selectPurpose ?? '') + '">' +
    '<input class="custom-select__value-input" type="hidden" id="' + escapeHtml(config.id) + '"' +
      (config.name ? ' name="' + escapeHtml(config.name) + '"' : '') + ' value="' + escapeHtml(selected.value) + '" ' + (config.attributes ?? '') + '>' +
    '<button class="custom-select__trigger" type="button" aria-label="' + escapeHtml(config.label) + '" aria-haspopup="listbox" aria-controls="' + escapeHtml(menuId) + '" aria-expanded="false" data-action="toggle-custom-select">' +
      '<span class="custom-select__value" data-layout-text>' + escapeHtml(selected.label) + '</span>' +
      '<span class="custom-select__chevron" aria-hidden="true">' + icon('chevron-down', 17) + '</span>' +
    '</button>' +
    '<div id="' + escapeHtml(menuId) + '" class="custom-select__menu" role="listbox" aria-label="' + escapeHtml(config.label) + '" popover="manual" hidden>' + menuOptions + '</div>' +
  '</div>';
}
