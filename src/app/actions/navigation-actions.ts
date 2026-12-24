import type { ActionRegistry } from '../core/action-registry';
import type { AppRuntime } from '../core/runtime-contract';
import { auditLibrary } from '../../domain/library-integrity';

export function registerNavigationActions(actions: ActionRegistry, runtime: AppRuntime): void {
  actions.register('nav', (element) => {
    const view = element.dataset.view;
    if (view) runtime.navigate(view as Parameters<AppRuntime['navigate']>[0]);
  });
  actions.register('choose-custom-select', (element) => {
    const wrapper = element.closest<HTMLElement>('.custom-select');
    const select = wrapper?.querySelector<HTMLSelectElement>('select.custom-select__native');
    const value = element.dataset.value;
    if (!wrapper || !select || value === undefined) return;
    if (!Array.from(select.options).some((option) => option.value === value)) return;
    select.value = value;
    const label = element.querySelector('span')?.textContent ?? '';
    const displayedValue = wrapper.querySelector<HTMLElement>('.custom-select__value');
    if (displayedValue) displayedValue.textContent = label;
    wrapper.querySelectorAll<HTMLElement>('[role="option"]').forEach((option) => {
      const selected = option.dataset.value === value;
      option.setAttribute('aria-selected', String(selected));
      option.classList.toggle('is-selected', selected);
    });
    const details = wrapper.querySelector<HTMLDetailsElement>('.custom-select__details');
    if (details) details.open = false;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
  actions.register('fill-language-tag', (element) => {
    const inputId = element.dataset.target;
    const value = element.dataset.value;
    if (!inputId || !value) return;
    const input = Array.from(runtime.root.querySelectorAll<HTMLInputElement>('input')).find((item) => item.id === inputId);
    if (!input) return;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.focus();
    const menu = element.closest<HTMLDetailsElement>('.language-tag-picker');
    if (menu) menu.open = false;
  });
  actions.register('settings-section', (element) => {
    const section = element.dataset.section;
    if (section === 'appearance' || section === 'storage' || section === 'reading' || section === 'writing' || section === 'integrity') {
      runtime.state.settingsSection = section;
      runtime.render();
    }
  });
  actions.register('run-library-check', () => {
    runtime.state.integrityReport = auditLibrary(runtime.state.entries, runtime.state.collections);
    runtime.render();
  });
  actions.register('settings-home', () => {
    runtime.state.settingsSection = 'home';
    runtime.render();
  });
  actions.register('open-entry', (element) => {
    const id = element.dataset.id;
    if (!id) return;
    runtime.state.selectedId = id;
    if (runtime.state.view === 'library' && runtime.state.selectedCollectionId) runtime.render();
    else runtime.navigate('entry');
  });
  actions.register('select-relation-group', (element) => {
    const kind = element.dataset.kind;
    if (kind === 'synonyms' || kind === 'antonyms' || kind === 'phrasalVerbs' || kind === 'expressions' || kind === 'collocations' || kind === 'wordFamily') {
      runtime.state.activeRelationGroup = kind;
      runtime.render();
    }
  });
}
