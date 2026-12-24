import type { AppSettings } from '../../domain/types';
import type { LibraryIntegrityReport } from '../../domain/library-integrity';
import type { SettingsSection } from '../core/app-state';
import { escapeHtml } from '../../domain/format';
import { icon } from '../components/icons';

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

export function renderSettings(
  storageMode: string,
  settings: AppSettings,
  section: SettingsSection = 'home',
  integrityReport?: LibraryIntegrityReport,
): string {
  const scale = String(settings.fontScale || 1);
  const option = (value: string, label: string, selected: string) =>
    '<option value="' + value + '"' + (selected === value ? ' selected' : '') + '>' + label + '</option>';
  const storageReady = storageMode === 'localstorage';
  const storageName = storageReady ? 'Local storage is available' : 'Local storage is unavailable';
  const storageDescription = storageReady
    ? 'Your browser confirmed access to Lexora’s local storage.'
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
      '</div></section>' +
      '<section class="settings-group"><h2 class="settings-group__heading">Experience</h2><div class="settings-category-list">' +
      sectionButton('appearance', 'settings', 'Appearance', 'Choose a dark or light interface', 'blue') +
      sectionButton('reading', 'type', 'Reading & accessibility', 'Adjust text size, typeface, and line spacing', 'amber') +
      sectionButton('writing', 'languages', 'Writing & languages', 'Text direction and language tags', 'purple') +
      '</div></section></div>';
  } else if (section === 'appearance') {
    const selectedTheme = settings.theme === 'light' ? 'light' : 'dark';
    content = backButton() + '<section class="settings-panel settings-panel--detail settings-appearance-panel">' +
      detailHeading('settings', 'blue', 'APPEARANCE', 'Choose your theme', 'Set the visual environment for the entire app. Your choice is saved on this device and does not change your dictionary content.') +
      '<fieldset class="theme-picker"><legend>INTERFACE THEME</legend>' +
        '<label class="theme-choice ' + (selectedTheme === 'dark' ? 'is-selected' : '') + '"><input type="radio" name="interface-theme" data-setting-theme value="dark"' + (selectedTheme === 'dark' ? ' checked' : '') + '><span class="theme-choice__preview theme-choice__preview--dark"><i></i><i></i><i></i></span><span class="theme-choice__copy"><strong>Dark</strong><small>Pure black canvas with quiet graphite surfaces.</small></span><span class="theme-choice__mark">' + icon('check-circle', 19) + '</span></label>' +
        '<label class="theme-choice ' + (selectedTheme === 'light' ? 'is-selected' : '') + '"><input type="radio" name="interface-theme" data-setting-theme value="light"' + (selectedTheme === 'light' ? ' checked' : '') + '><span class="theme-choice__preview theme-choice__preview--light"><i></i><i></i><i></i></span><span class="theme-choice__copy"><strong>Light</strong><small>Soft white surfaces with clear, dark typography.</small></span><span class="theme-choice__mark">' + icon('check-circle', 19) + '</span></label>' +
      '</fieldset>' +
      '<p class="settings-footnote">The theme is applied immediately and remains active when you reopen Lexora on this device.</p></section>';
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
      detailHeading('type', 'amber', 'READING & ACCESSIBILITY', 'Make reading comfortable', 'Choose a presentation that works for you. These settings do not alter saved content.') +
      '<label class="settings-field"><span>INTERFACE & READING TEXT SIZE</span><select data-setting-font>' +
      option('0.9', 'Compact', scale) + option('1', 'Standard', scale) + option('1.12', 'Large', scale) + option('1.24', 'Extra large', scale) + option('1.4', 'Maximum', scale) +
      '</select><small>This scales headings, labels, controls, navigation, and lexical content throughout the interface. Layouts reflow as text grows.</small></label>' +
      '<label class="settings-field"><span>CONTENT TYPEFACE</span><select data-setting-content-font>' +
      option('system', 'Device system (recommended)', settings.contentFont ?? 'system') +
      option('serif', 'Serif', settings.contentFont ?? 'system') +
      option('mono', 'Monospaced', settings.contentFont ?? 'system') +
      '</select><small>Available fonts depend on your device. The system option includes fallbacks for a range of writing systems.</small></label>' +
      '<label class="settings-field"><span>LINE SPACING</span><select data-setting-line-spacing>' +
      option('compact', 'Compact', settings.lineSpacing ?? 'normal') +
      option('normal', 'Comfortable', settings.lineSpacing ?? 'normal') +
      option('relaxed', 'Relaxed', settings.lineSpacing ?? 'normal') +
      '</select><small>Adjust the space between lines in dictionary content and previews.</small></label>' +
      '<div class="type-preview"><span class="eyebrow">MULTI-SCRIPT PREVIEW</span><p lang="en-CA">Words are the building blocks of thought.</p><p lang="ru" dir="auto">Пример текста</p><p lang="ar" dir="auto">مثال على النص</p><p lang="hi" dir="auto">पाठ का उदाहरण</p><p lang="ja" dir="auto">テキストの例</p><p lang="zh-Hans" dir="auto">中文示例</p><p lang="he" dir="auto">דוגמת טקסט</p></div></section>';
  } else if (section === 'writing') {
    const language = escapeHtml(settings.defaultLanguage || 'en-CA');
    content = backButton() + '<section class="settings-panel settings-panel--detail">' +
      detailHeading('languages', 'purple', 'MULTILINGUAL WRITING', 'Write in any script', 'The interface language is fixed to Canadian English. This preference sets the default language for new entries; it does not restrict which characters you can use.') +
      '<label class="settings-field"><span>DEFAULT LANGUAGE FOR NEW ENTRIES · BCP 47 TAG</span><input data-setting-language type="text" inputmode="text" maxlength="35" dir="ltr" list="lexora-languages" value="' + language + '" placeholder="e.g. ru, ar, hi, zh-Hans"><datalist id="lexora-languages"><option value="en-CA">English · Canada</option><option value="pt-BR">Portuguese · Brazil</option><option value="es-MX">Spanish · Mexico</option><option value="ru">Русский</option><option value="ar">العربية</option><option value="he">עברית</option><option value="hi">हिन्दी</option><option value="zh-Hans">中文 · 简体</option><option value="zh-Hant">中文 · 繁體</option><option value="ja">日本語</option><option value="ko">한국어</option><option value="el">Ελληνικά</option><option value="uk">Українська</option><option value="bn">বাংলা</option><option value="th">ไทย</option></datalist><small>Enter any valid BCP 47 language tag. Examples: ru, ar-EG, zh-Hans, sr-Latn, or pa-Arab.</small></label>' +
      '<label class="settings-field"><span>DEFAULT WRITING DIRECTION</span><select data-setting-direction>' +
      option('auto', 'Automatic (recommended)', settings.writingDirection ?? 'auto') +
      option('ltr', 'Left to right', settings.writingDirection ?? 'auto') +
      option('rtl', 'Right to left', settings.writingDirection ?? 'auto') +
      '</select><small>Automatic detects the direction of each term and text field independently.</small></label>' +
      '<div class="script-support"><div><strong>Alphabets and writing systems</strong><small>Latin · Cyrillic · Arabic · Hebrew · Greek · Devanagari · CJK · and others supported by your device.</small></div><span>' + icon('check-circle', 20) + '</span></div>' +
      '<p class="settings-footnote">Content is stored as Unicode. The exact appearance of each script depends on the fonts available in your operating system or browser.</p></section>';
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
    reading: 'Reading & accessibility',
    writing: 'Writing & languages',
    integrity: 'Diagnostics',
  };
  return '<section class="page-view settings-view settings-view--' + section + '">' +
    '<div class="page-intro settings-intro"><div><span class="eyebrow">PREFERENCES</span><h1>' + titles[section] + '<span class="accent-dot">.</span></h1>' +
    (section === 'home' ? '<p>Manage your library, reading, and writing preferences.</p>' : '<p>Settings for your Lexora library.</p>') +
    '</div></div>' + content + '</section>';
}
