import type { ActionRegistry } from '../core/action-registry';
import type { AppRuntime } from '../core/runtime-contract';
import { auditLibrary } from '../../domain/library-integrity';

export function registerNavigationActions(actions: ActionRegistry, runtime: AppRuntime): void {
  actions.register('nav', (element) => {
    const view = element.dataset.view;
    if (view) runtime.navigate(view as Parameters<AppRuntime['navigate']>[0]);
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
