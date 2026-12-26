import '../styles/index.css';
import { requireDictionaryMembership } from './hub-access';

await window.SouthstarLanguage?.ready;
window.SouthstarLanguage?.setProduct('dictionary');

const rootElement = document.getElementById('app');
if (!rootElement) throw new Error('The Personal Dictionary application root could not be found.');
const root: HTMLElement = rootElement;

// Membership must be confirmed before local storage is loaded or initialised.
const membershipAllowed = await requireDictionaryMembership(root);
if (!membershipAllowed) {
  // Do not load the local library or initialize its editing interface while access is paused.
} else {
  const [{ DictionaryApp }, { createDictionaryStore }, { cleanLegacyStorage }, { runBootSequence }] = await Promise.all([
    import('../app/app'),
    import('../data/factory'),
    import('../data/reset-legacy-storage'),
    import('./boot-sequence'),
  ]);

  const bootLayer = document.getElementById('boot-layer');
  if (!bootLayer) throw new Error('The DICTIONARY startup layer could not be found.');

  // Cleanup is deliberately non-blocking and runs only after membership has been verified.
  void cleanLegacyStorage().catch(() => undefined);

  const app = new DictionaryApp(root, createDictionaryStore());
  void runBootSequence(app, root, bootLayer);
}
