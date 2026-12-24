import { ActionRegistry } from '../core/action-registry';
import type { AppRuntime, EntryMutationPort } from '../core/runtime-contract';
import type { BackupController } from '../controllers/backup-controller';
import type { SearchController } from '../controllers/search-controller';
import { registerNavigationActions } from './navigation-actions';
import { registerEntryActions } from './entry-actions';
import { registerLibraryActions } from './library-actions';
import { registerBackupActions } from './backup-actions';
import { registerPracticeActions } from './practice-actions';

export function createActionRegistry(
  runtime: AppRuntime,
  entries: EntryMutationPort,
  backup: BackupController,
  search: SearchController,
): ActionRegistry {
  const actions = new ActionRegistry();
  registerNavigationActions(actions, runtime);
  registerEntryActions(actions, runtime, entries);
  registerLibraryActions(actions, search);

  if (runtime.features.has('settings')) registerBackupActions(actions, backup);
  if (runtime.features.has('exercises')) registerPracticeActions(actions, runtime);

  return actions;
}
