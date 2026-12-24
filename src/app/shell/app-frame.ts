import type { AppState } from '../core/app-state';
import type { FeatureRegistry } from '../core/feature-registry';
import { escapeHtml } from '../../domain/format';
import { icon } from '../components/icons';

function navigationItem(id: string, label: string, glyph: string, state: AppState): string {
  const active = state.view === id || (id === 'dictionary' && state.view === 'entry');
  return '<button class="nav-item ' + (active ? 'is-active' : '') + '" data-action="nav" data-view="' + id + '">' +
    icon(glyph, 19) + '<span>' + escapeHtml(label) + '</span></button>';
}

function renderNavigation(features: FeatureRegistry, state: AppState, mobile = false): string {
  const items = features.navigation().map((feature) => {
    const descriptor = feature.navigation;
    if (!descriptor) return '';
    const label = mobile && feature.id === 'library' ? 'Início'
      : mobile && feature.id === 'dictionary' ? 'Palavras'
      : mobile && feature.id === 'exercises' ? 'Prática'
      : mobile && feature.id === 'settings' ? 'Ajustes'
      : descriptor.label;
    return navigationItem(feature.id, label, descriptor.icon, state);
  }).join('');

  return mobile
    ? '<nav class="mobile-nav" aria-label="Navegação principal">' + items + '</nav>'
    : '<aside class="sidebar"><a class="brand-lockup" href="#library" data-action="nav" data-view="library"><span class="brand-wordmark">LEXORA</span><small>PERSONAL LEXICAL LIBRARY</small></a><div class="sidebar-label">LIBRARY</div><nav aria-label="Navegação principal">' + items + '</nav><div class="sidebar-bottom"><span class="privacy-pip"></span><div><strong>Local first</strong><small>Os teus dados são teus.</small></div></div></aside>';
}

export function renderAppFrame(
  state: AppState,
  features: FeatureRegistry,
  content: string,
  modal: string,
  toast: string,
): string {
  const current = features.get(state.view);
  const libraryHome = state.view === 'library';
  const controls = libraryHome ? '' :
    '<label class="search-field top-search">' + icon('search', 18) +
    '<input data-focus="global-search" data-global-search="true" type="search" value="' + escapeHtml(state.search) +
    '" placeholder="Pesquisar no teu léxico…" autocomplete="off" aria-label="Pesquisar no dicionário"><kbd>⌘ K</kbd></label>' +
    '<button class="top-add" data-action="new-entry">' + icon('plus', 18) + '<span>Nova entrada</span></button>';

  const header = '<header class="topbar"><div class="mobile-brand"><span class="brand-wordmark">LEXORA</span></div>' +
    '<div class="breadcrumb"><span>LEXORA</span><b>/</b><strong>' + escapeHtml(current?.title ?? 'Os teus dicionários') + '</strong></div>' +
    controls + '</header>';

  return '<div class="app-shell">' + renderNavigation(features, state) +
    '<main class="main-shell">' + header + content + '</main></div>' +
    renderNavigation(features, state, true) + toast + modal;
}
