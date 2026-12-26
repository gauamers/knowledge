import type { AppSettings, Collection, PartOfSpeechOption } from '../../domain/types';
import type { LibraryIntegrityReport } from '../../domain/library-integrity';
import type { SettingsSection } from '../core/app-state';
import { escapeHtml } from '../../domain/format';
import { icon } from '../components/icons';
import { renderCustomSelect } from '../components/custom-select';
import { THEME_REGISTRY, isInterfaceTheme } from '../../domain/theme-registry';

type CategoryColour = 'blue' | 'green' | 'amber' | 'purple';

function sectionButton(id: Exclude<SettingsSection, 'home'>, glyph: string, title: string, description: string, colour: CategoryColour): string {
  return '<button class="settings-category" data-action="settings-section" data-section="' + id + '">' +
    '<span class="settings-category__icon settings-category__icon--' + colour + '">' + icon(glyph, 23) + '</span>' +
    '<span class="settings-category__copy"><strong>' + title + '</strong><small>' + description + '</small></span>' +
    '<span class="settings-category__chevron">' + icon('chevron-right', 18) + '</span></button>';
}

function backButton(): string {
  return '<button class="settings-back" data-action="settings-home">' + icon('arrow-left', 18) + '<span>All settings</span></button>';
}

function detailHeading(glyph: string, colour: CategoryColour, eyebrow: string, title: string, description: string): string {
  return '<header class="settings-detail-heading">' +
    '<span class="settings-detail-heading__icon settings-detail-heading__icon--' + colour + '">' + icon(glyph, 25) + '</span>' +
    '<div><span class="eyebrow">' + eyebrow + '</span><h2>' + title + '</h2><p>' + description + '</p></div></header>';
}

function formatDate(value?: string): string {
  if (!value) return 'No backup has been exported on this device.';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'The date of the last backup is unavailable.'
    : 'Last backup: ' + date.toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' });
}

function renderIntegrityReport(report?: LibraryIntegrityReport): string {
  if (!report) {
    return '<div class="integrity-empty"><span class="integrity-empty__icon">' + icon('scan-search', 26) + '</span>' +
      '<strong>Your library has not been checked yet.</strong><p>Run a consistency check to look for broken references, duplicate identifiers, and incomplete entries. This check does not change or delete your data.</p></div>';
  }

  const errors = report.issues.filter((issue) => issue.severity === 'error').length;
  const warnings = report.issues.filter((issue) => issue.severity === 'warning').length;
  const clean = errors === 0 && warnings === 0;
  const statusClass = errors ? 'error' : warnings ? 'warning' : 'success';
  const statusTitle = errors
    ? 'Inconsistencies were found'
    : warnings ? 'Some items need a closer look' : 'Your library is consistent';
  const examples = report.issues.slice(0, 3).map((issue) =>
    '<li class="integrity-issue integrity-issue--' + issue.severity + '"><span>' + icon(issue.severity === 'error' ? 'alert-circle' : 'info', 17) + '</span><div><strong>' + escapeHtml(issue.title) + '</strong><small>' + escapeHtml(issue.detail) + '</small></div></li>',
  ).join('');
  const checked = new Date(report.checkedAt).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' });

  return '<div class="integrity-report integrity-report--' + statusClass + '">' +
    '<div class="integrity-report__status"><span class="integrity-report__symbol">' + icon(clean ? 'check-circle' : errors ? 'alert-circle' : 'info', 22) + '</span>' +
    '<div><strong>' + statusTitle + '</strong><small>Check completed ' + checked + '</small></div></div>' +
    '<div class="integrity-metrics"><div><strong>' + report.entriesChecked + '</strong><small>Entries checked</small></div><div><strong>' + report.collectionsChecked + '</strong><small>Dictionaries</small></div><div><strong>' + errors + '</strong><small>Errors</small></div><div><strong>' + warnings + '</strong><small>Warnings</small></div></div>' +
    (examples ? '<ul class="integrity-issues">' + examples + '</ul>' : '<p class="integrity-clean-note">No broken references, duplicate identifiers, or incomplete entries were found.</p>') +
    (report.issues.length > 3 ? '<p class="integrity-more">There are ' + (report.issues.length - 3) + ' more item(s). Run the check again after reviewing the issues shown.</p>' : '') +
    '</div>';
}

function renderCategoryManager(options: PartOfSpeechOption[]): string {
  const rows = options.map((option, index) =>
    '<article class="part-category-row" data-part-option-row data-option-id="' + escapeHtml(option.id) + '">' +
      '<div class="part-category-row__top"><span class="part-category-row__index">' + String(index + 1).padStart(2, '0') + '</span>' +
        '<input type="text" maxlength="60" data-part-option-field="label" aria-label="Category name" value="' + escapeHtml(option.label) + '">' +
        '<div class="part-category-row__actions">' +
          '<button class="icon-button" type="button" data-action="move-part-option" data-id="' + escapeHtml(option.id) + '" data-direction="-1" aria-label="Move ' + escapeHtml(option.label) + ' up"' + (index === 0 ? ' disabled' : '') + '>' + icon('arrow-up', 15) + '</button>' +
          '<button class="icon-button" type="button" data-action="move-part-option" data-id="' + escapeHtml(option.id) + '" data-direction="1" aria-label="Move ' + escapeHtml(option.label) + ' down"' + (index === options.length - 1 ? ' disabled' : '') + '>' + icon('arrow-down', 15) + '</button>' +
          '<button class="icon-button" type="button" data-action="delete-part-option" data-id="' + escapeHtml(option.id) + '" aria-label="Delete ' + escapeHtml(option.label) + '"' + (options.length <= 1 ? ' disabled' : '') + '>' + icon('trash', 15) + '</button>' +
        '</div></div>' +
      '<input class="part-category-row__description" type="text" maxlength="150" data-part-option-field="description" aria-label="Description for ' + escapeHtml(option.label) + '" value="' + escapeHtml(option.description) + '" placeholder="One-line explanation, visible only in Settings">' +
    '</article>',
  ).join('');
  return '<div class="part-category-list">' + rows + '</div>';
}

function renderDictionaryPreferenceList(collections: Collection[]): string {
  if (!collections.length) {
    return '<div class="empty-panel dictionary-preference-empty"><h3>No dictionaries yet</h3><p>Create a dictionary first. Its individual type, text sizes, contrast, and sorting can then be adjusted here.</p></div>';
  }
  return '<div class="dictionary-preference-list">' + collections.map((collection) =>
    '<article class="dictionary-preference-row"><div><strong>' + escapeHtml(collection.name) + '</strong><small>' +
      (collection.format === 'monograph' ? 'Deep Study' : 'Quick Reference') + ' · ' + collection.entryIds.length + ' ' + (collection.entryIds.length === 1 ? 'word' : 'words') + '</small></div>' +
      '<div class="dictionary-preference-row__actions"><button class="button button--quiet" type="button" data-action="edit-collection-display" data-id="' + escapeHtml(collection.id) + '">' + icon('sliders-horizontal', 15) + ' Customise</button>' +
      '<button class="button button--danger" type="button" data-action="delete-collection" data-id="' + escapeHtml(collection.id) + '">' + icon('trash', 15) + ' Delete</button></div></article>',
  ).join('') + '</div>';
}

export function renderSettings(
  storageMode: string,
  settings: AppSettings,
  section: SettingsSection = 'home',
  integrityReport?: LibraryIntegrityReport,
  collections: Collection[] = [],
): string {
  const scale = String(settings.fontScale || 1);
  const storageReady = storageMode === 'localstorage';
  const storageName = storageReady ? 'Local storage is available' : 'Local storage is unavailable';
  const storageDescription = storageReady
    ? 'Your browser confirmed access to DICTIONARY’s local storage.'
    : 'Your browser could not confirm that local storage is available.';
  const storageWarning = !storageReady
    ? '<p class="storage-warning">Local storage could not be confirmed. Avoid closing this page before exporting a backup of your data.</p>'
    : '';

  let content = '';
  if (section === 'home') {
    content = '<div class="settings-category-groups">' +
      '<section class="settings-group"><h2 class="settings-group__heading">My library</h2><div class="settings-category-list">' +
      sectionButton('storage', 'database', 'Local storage & backups', 'Check storage, export, or restore your data', 'blue') +
      sectionButton('integrity', 'scan-search', 'Library diagnostics', 'Check entries and dictionary links', 'green') +
      sectionButton('categories', 'list-checks', 'Grammatical categories', 'Create, rename, reorder, and restore categories', 'purple') +
      '</div></section>' +
      '<section class="settings-group"><h2 class="settings-group__heading">Experience</h2><div class="settings-category-list">' +
      sectionButton('appearance', 'settings', 'Appearance', 'Choose a dark or light interface', 'blue') +
      sectionButton('reading', 'type', 'Interface & accessibility', 'Adjust interface text, typeface, spacing, and contrast', 'amber') +
      sectionButton('dictionary-reading', 'book-open', 'Dictionary presentation', 'Customise the content and order of each dictionary', 'purple') +
      '</div></section>' +
      '<section class="settings-group"><h2 class="settings-group__heading">Support</h2><div class="settings-category-list">' +
      '<button class="settings-category" type="button" data-action="open-donation-modal"><span class="settings-category__icon settings-category__icon--green">' + icon('heart', 23) + '</span>' +
      '<span class="settings-category__copy"><strong>Donate to DICTIONARY</strong><small>Support continued development and keep DICTIONARY growing</small></span>' +
      '<span class="settings-category__chevron">' + icon('chevron-right', 18) + '</span></button>' +
      '</div></section></div>';
  } else if (section === 'appearance') {
    const selectedTheme = isInterfaceTheme(settings.theme) ? settings.theme : 'dark';
    content = backButton() + '<section class="settings-panel settings-panel--detail settings-appearance-panel">' +
      detailHeading('settings', 'blue', 'APPEARANCE', 'Choose your theme', 'Set the visual environment for the application. Your choice is saved on this device.') +
      '<fieldset class="theme-picker"><legend>INTERFACE THEME</legend>' +
        Object.entries(THEME_REGISTRY).map(([themeId, theme]) =>
          '<label class="theme-choice ' + (selectedTheme === themeId ? 'is-selected' : '') + '"><input type="radio" name="interface-theme" data-setting-theme value="' + escapeHtml(themeId) + '"' + (selectedTheme === themeId ? ' checked' : '') + '><span class="theme-choice__preview theme-choice__preview--' + escapeHtml(theme.preview) + '"><i></i><i></i><i></i></span><span class="theme-choice__copy"><strong>' + escapeHtml(theme.label) + '</strong><small>' + escapeHtml(theme.description) + '</small></span><span class="theme-choice__mark">' + icon('check-circle', 19) + '</span></label>',
        ).join('') +
      '</fieldset>' +
      '<p class="settings-footnote">Dictionary content has its own presentation preferences, independent of this interface theme.</p></section>';
  } else if (section === 'storage') {
    content = backButton() + '<section class="settings-panel settings-panel--detail">' +
      detailHeading('database', 'blue', 'LOCAL DATA', 'Local storage & backups', 'Your dictionaries are stored in this browser. Export a backup to transfer or recover your library.') +
      '<div class="storage-status storage-status--' + (storageReady ? 'ready' : 'unavailable') + '"><span class="storage-status__icon">' + icon(storageReady ? 'check-circle' : 'alert-circle', 20) + '</span><span class="storage-status__copy"><strong>' + storageName + '</strong><small>' + storageDescription + '</small></span></div>' +
      '<div class="backup-last">' + icon('history', 17) + '<span>' + escapeHtml(formatDate(settings.lastBackupAt)) + '</span></div>' +
      storageWarning +
      '<div class="settings-actions"><button class="button button--accent" data-action="export-backup">' + icon('download', 17) + ' Export backup</button><button class="button button--quiet" data-action="import-trigger">' + icon('upload', 17) + ' Restore backup</button><input id="backup-file" type="file" accept=".json,application/json" hidden></div>' +
      '<p class="settings-footnote">Restoring a backup replaces the current data after validation and your confirmation.</p></section>';
  } else if (section === 'reading') {
    content = backButton() + '<section class="settings-panel settings-panel--detail">' +
      detailHeading('type', 'amber', 'INTERFACE & ACCESSIBILITY', 'Make the interface comfortable', 'These preferences apply to navigation, controls, labels, and application chrome. Dictionary content is configured separately.') +
      '<div class="settings-field"><span>INTERFACE TEXT SIZE</span>' +
      renderCustomSelect({ id: 'setting-font-scale', label: 'Interface text size', value: scale, attributes: 'data-setting-font', options: [
        { value: '0.9', label: 'Compact' }, { value: '1', label: 'Standard' }, { value: '1.12', label: 'Large' }, { value: '1.24', label: 'Extra large' }, { value: '1.5', label: '150%' }, { value: '1.75', label: '175%' }, { value: '2', label: '200%' },
      ] }) +
      '<small>Scales the application interface up to 200% without changing your browser zoom.</small></div>' +
      '<div class="settings-field"><span>INTERFACE TYPEFACE</span>' +
      renderCustomSelect({ id: 'setting-content-font', label: 'Interface typeface', value: settings.contentFont ?? 'system', attributes: 'data-setting-content-font', options: [
        { value: 'system', label: 'Device system (recommended)' }, { value: 'serif', label: 'Serif' }, { value: 'mono', label: 'Monospaced' },
      ] }) +
      '<small>Applies to navigation, controls, and larger interface text.</small></div>' +
      '<div class="settings-field"><span>SMALL TEXT TYPEFACE</span>' +
      renderCustomSelect({ id: 'setting-small-text-font', label: 'Small text typeface', value: settings.smallTextFont ?? 'legible', attributes: 'data-setting-small-text-font', options: [
        { value: 'legible', label: 'High-legibility sans' }, { value: 'match', label: 'Match interface typeface' },
      ] }) +
      '<small>Designed for captions, hints, labels, and other supporting text. Dictionary entries keep their own typeface.</small></div>' +
      '<div class="settings-field"><span>INTERFACE LINE SPACING</span>' +
      renderCustomSelect({ id: 'setting-line-spacing', label: 'Interface line spacing', value: settings.lineSpacing ?? 'normal', attributes: 'data-setting-line-spacing', options: [
        { value: 'compact', label: 'Compact' }, { value: 'normal', label: 'Comfortable' }, { value: 'relaxed', label: 'Relaxed' },
      ] }) +
      '<small>Adjusts explanatory copy and other interface text.</small></div>' +
      '<div class="settings-field settings-accessibility-field"><span>TEXT CONTRAST</span>' +
        '<label class="settings-toggle"><input type="checkbox" data-setting-high-contrast' + (settings.highContrast ? ' checked' : '') + '><span><strong>Increase primary text contrast</strong><small>Strengthens the contrast of main headings and body text against the interface.</small></span></label>' +
        '<label class="settings-toggle"><input type="checkbox" data-setting-high-secondary-contrast' + (settings.highSecondaryContrast ? ' checked' : '') + '><span><strong>Increase secondary text contrast</strong><small>Brightens muted captions, hints, labels, and small supporting text.</small></span></label>' +
      '</div>' +
      '<div class="type-preview"><div class="type-preview__heading"><span class="eyebrow">LIVE PREVIEW</span><strong>Your interface, in practice</strong></div>' +
      '<div class="type-preview__sample"><h3>Words are the building blocks of thought.</h3><p>Clear language makes ideas easier to understand, remember, and share.</p><small>Secondary text · Supporting information and helpful details.</small></div>' +
      '<div class="type-preview__scripts"><span class="eyebrow">MULTI-SCRIPT SUPPORT</span><p lang="ru" dir="auto">Пример текста</p><p lang="ar" dir="auto">مثال على النص</p><p lang="hi" dir="auto">पाठ का उदाहरण</p><p lang="ja" dir="auto">テキストの例</p><p lang="zh-Hans" dir="auto">中文示例</p><p lang="he" dir="auto">דוגמת טקסט</p></div></div></section>';
  } else if (section === 'categories') {
    content = backButton() + '<section class="settings-panel settings-panel--detail settings-categories-panel">' +
      detailHeading('list-checks', 'purple', 'VOCABULARY ORGANISATION', 'Grammatical categories', 'Build the category list used by the entry editor and dictionary filters. Category descriptions appear only in this settings area.') +
      '<div class="category-manager-summary"><span>' + settings.partOfSpeechOptions.length + ' of 30 categories</span><span>Minimum: 1</span></div>' +
      renderCategoryManager(settings.partOfSpeechOptions) +
      '<div class="settings-actions category-manager-actions">' +
        '<button class="button button--accent" type="button" data-action="add-part-option"' + (settings.partOfSpeechOptions.length >= 30 ? ' disabled' : '') + '>' + icon('plus', 16) + ' Add category</button>' +
        '<button class="button button--quiet" type="button" data-action="reset-part-options">' + icon('rotate-ccw', 16) + ' Restore original list</button>' +
      '</div>' +
      '<p class="settings-footnote">You can keep between 1 and 30 categories. Removing a category does not delete words already assigned to it; their saved category value remains intact.</p></section>';
  } else if (section === 'dictionary-reading') {
    content = backButton() + '<section class="settings-panel settings-panel--detail">' +
      detailHeading('book-open', 'purple', 'DICTIONARY-SPECIFIC PRESENTATION', 'Customise each dictionary', 'These settings affect only the selected dictionary’s saved content. Interface size and interface contrast remain independent.') +
      renderDictionaryPreferenceList(collections) +
      '<p class="settings-footnote">You can also open a dictionary and choose its display settings from its own toolbar. Changes apply only to that dictionary.</p></section>';
  } else {
    content = backButton() + '<section class="settings-panel settings-panel--detail">' +
      detailHeading('scan-search', 'green', 'LOCAL CHECK', 'Library diagnostics', 'Check your library for consistency without changing any data. This analysis runs on your device.') +
      renderIntegrityReport(integrityReport) +
      '<div class="settings-actions"><button class="button button--accent" data-action="run-library-check">' + icon('scan-search', 17) + ' ' + (integrityReport ? 'Run check again' : 'Run library check') + '</button></div>' +
      '<p class="settings-footnote">The check looks for duplicate identifiers, missing references, and entries without a definition. Repeated terms are treated as warnings because they may be legitimate homonyms.</p></section>';
  }

  const titles: Record<SettingsSection, string> = {
    home: 'Settings',
    appearance: 'Appearance',
    storage: 'Storage',
    reading: 'Interface & accessibility',
    categories: 'Grammatical categories',
    'dictionary-reading': 'Dictionary presentation',
    integrity: 'Diagnostics',
  };
  return '<section class="page-view settings-view settings-view--' + section + '">' +
    '<div class="page-intro settings-intro"><div><span class="eyebrow">PREFERENCES</span><h1>' + titles[section] + '<span class="accent-dot">.</span></h1>' +
    (section === 'home' ? '<p>Manage your dictionaries, interface, and reading preferences.</p>' : '<p>Settings for your DICTIONARY library.</p>') +
    '</div></div>' + content + '</section>';
}
