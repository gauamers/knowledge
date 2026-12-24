import type { AppState } from '../core/app-state';
import type { FeatureRegistry } from '../core/feature-registry';
import { escapeHtml } from '../../domain/format';
import { icon } from '../components/icons';

function navigationItem(id: string, label: string, glyph: string, state: AppState, mobile = false): string {
  const active = state.view === id || (id === 'dictionary' && state.view === 'entry');
  return '<button class="nav-item ' + (active ? 'is-active' : '') + '" data-action="nav" data-view="' + id + '">' +
    icon(glyph, mobile ? 30 : 19) + '<span>' + escapeHtml(label) + '</span></button>';
}

function renderNavigation(features: FeatureRegistry, state: AppState, mobile = false): string {
  const items = features.navigation().map((feature) => {
    const descriptor = feature.navigation;
    if (!descriptor) return '';
    const label = mobile && feature.id === 'library' ? 'Home'
      : mobile && feature.id === 'dictionary' ? 'Words'
      : mobile && feature.id === 'exercises' ? 'Practice'
      : mobile && feature.id === 'settings' ? 'Settings'
      : descriptor.label;
    return navigationItem(feature.id, label, descriptor.icon, state, mobile);
  }).join('');

  return mobile
    ? '<nav class="mobile-nav" aria-label="Main navigation">' + items + '</nav>'
    : '<aside class="sidebar"><div class="sidebar-label">LIBRARY</div><nav aria-label="Main navigation">' + items + '</nav><div class="sidebar-bottom"><span class="privacy-pip"></span><div><strong>Local first</strong><small>Your data belongs to you.</small></div></div></aside>';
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
  const controls = libraryHome || state.view === 'dictionary' || state.view === 'settings' ? '' :
    '<label class="search-field top-search">' + icon('search', 18) +
    '<input data-focus="global-search" data-global-search="true" type="search" value="' + escapeHtml(state.search) +
    '" placeholder="Search your lexicon…" autocomplete="off" dir="auto" aria-label="Search the dictionary"><kbd>⌘ K</kbd></label>' +
    '<button class="top-add" data-action="new-entry">' + icon('plus', 18) + '<span>New entry</span></button>';

  // Brand identity belongs in the document title and loading screen, not in app chrome.
  const header = controls
    ? '<header class="topbar"><div class="breadcrumb"><strong>' +
      escapeHtml(current?.title ?? 'Your dictionaries') + '</strong></div>' + controls + '</header>'
    : '';

  return '<div class="app-shell">' + renderNavigation(features, state) +
    '<main class="main-shell">' + header + content + '</main></div>' +
    renderNavigation(features, state, true) + toast + modal;
}
