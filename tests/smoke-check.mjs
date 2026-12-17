import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const js = readFileSync('assets/scripts/knowledge-studio.js', 'utf8');
const css = readFileSync('assets/styles/knowledge-studio.css', 'utf8');

assert.match(html, /assets\/styles\/knowledge-studio\.css/);
assert.match(html, /assets\/scripts\/knowledge-studio\.js/);
assert.ok(css.length > 1000, 'stylesheet must not be empty');
assert.ok(js.length > 1000, 'application runtime must not be empty');
assert.doesNotMatch(html, /<style\b/i, 'styles belong in the CSS asset');
assert.doesNotMatch(html, /<script\b(?![^>]*\bsrc=)[^>]*>/i, 'runtime belongs in the JS asset');
new Function(js);

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'static HTML IDs must be unique');
for (const id of ['app','saveStatus','tutorialBtn','backupFile','workspaceMenuBtn','searchInput','tree','mainContent','modalBackdrop','modalFields','modalConfirm']) {
  assert.ok(ids.includes(id), 'required application element missing: ' + id);
}

assert.match(js, /function installTwoTapWriting/);
assert.match(js, /newBookModel/);
assert.match(js, /model:source\.model==='monograph'\?'monograph':'compendium'/);
assert.match(js, /function orderedGroups\(chapter\)/);
assert.match(js, /chapterSortGroups/);
assert.match(js, /state.model==='monograph'/);
assert.match(js, /monograph-page/);
assert.match(js, /state.model==='monograph'\?\['Syntactic profile/);
assert.match(js, /el\.readOnly=true/);
assert.match(js, /el\.setAttribute\('contenteditable','false'\)/);
assert.match(js, /ev\.preventDefault\(\);arm\(el\)/);
assert.match(js, /unlock\(el\);el\.focus\(\{preventScroll:true\}\)/);
assert.match(js, /suppressFocusout\.add\(el\)/);
assert.match(js, /if\(isField\(el\)&&!enabled\.has\(el\)\)lock\(el\)/);
assert.doesNotMatch(js, /workspaceMenuSearch'\)\.focus\(\)/, 'menu autofocus must not bypass the two-tap gate');
assert.doesNotMatch(js, /first\.focus\(\)/, 'modal autofocus must not bypass the two-tap gate');
assert.match(js, /el\.id!=='backupFile'&&el\.id!=='workspaceMenuDetails'/, 'menu cleanup must preserve the native details control and hidden file picker');
assert.match(html, /id=["']workspaceMenuOverlay["']/, 'the menu panel must exist in the HTML before runtime initialisation');
assert.match(js, /overlay=document\.getElementById\('workspaceMenuOverlay'\)/, 'menu logic must bind to the canonical static panel');
assert.match(js, /details\.addEventListener\('toggle'/, 'the native disclosure state must drive the menu');
assert.doesNotMatch(js, /overlay\.innerHTML=/, 'menu markup must not be rebuilt dynamically');
assert.match(css, /\.workspace-menu-native\[open\]>\.workspace-menu-overlay/, 'the native open state must expose the menu panel');
assert.doesNotMatch(html, /id=[\"'](?:backupExport|backupImport|previewBtn|newEntryTop)[\"']/, 'legacy header controls must not exist in the document');
assert.doesNotMatch(js, /setupLibraryControls|studioToolsBtn|newEntryTop|previewBtn/, 'legacy header injection and bindings must be removed');
assert.doesNotMatch(js, /const previousRender=render/, 'the old fallback renderer must not replace the canonical renderer');
assert.match(js, /function setupWorkspaceMenu\(\)/, 'the central workspace menu must be initialized');
assert.match(js, /function seedExampleBooks\(\)/, 'the two reference books must be seeded');
assert.ok(js.includes("html.replace('</section><section class=\"home-note\">'"), 'workflow must be inserted into the current home layout');
assert.match(js, /if\(action==='design'\)editBookSettings\(\)/, 'workflow actions must call current functions');
assert.match(js, /data\.project\|\|data/, 'legacy single-book backups must remain importable');
assert.doesNotMatch(js, /\\\\n/, 'Markdown/CSV exports must not contain literal escaped line-break sequences');


assert.match(js, /function seedExampleBooks\(\)/);
assert.match(js, /exampleBooksSeeded:!!raw\.exampleBooksSeeded/);
assert.match(js, /sample-compendium/);
assert.match(js, /sample-monograph/);
assert.match(js, /newBookModel/);
assert.match(js, /21/);

assert.match(js, /const activeId=raw\.activeId==null\?null:\(books\.some\(b=>b\.id===raw\.activeId\)\?raw\.activeId:null\)/, 'missing or stale active-book IDs must return to the library without opening a publication');
assert.match(js, /exampleBooksSeeded:library\.exampleBooksSeeded/, 'library backups must preserve the sample-book seed state');
assert.match(js, /exampleBooksSeeded:data\.exampleBooksSeeded!==false/, 'library imports must not silently recreate intentionally deleted sample books');
assert.match(js, /function safeIdentifier\(/, 'imported identifiers must be constrained before reaching HTML attributes');
assert.match(js, /function auditProject\(\)/, 'the editorial audit must be a canonical function');
assert.match(js, /function flushPendingSave\(\)/, 'pending edits must be flushed before page suspension');
assert.match(js, /window\.addEventListener\('pagehide',flushPendingSave\)/, 'page exit must flush the debounced save');
assert.match(js, /visibilitychange',\(\)=>\{if\(document\.visibilityState==='hidden'\)flushPendingSave\(\)\}/, 'backgrounding the app must flush pending edits');
assert.match(js, /function csvCell\(v\).*protectedValue/, 'CSV export must neutralise spreadsheet formula injection');
assert.match(js, /duplicate-entry-title/, 'the audit must detect duplicate entry titles');
assert.match(js, /missing-sources/, 'the audit must detect missing source metadata');
assert.match(js, /invalid-section-style/, 'the audit must detect unsupported section settings');
assert.match(js, /textBudget=20\*1024\*1024/, 'normalisation must enforce a total text budget');
assert.match(js, /entryCount>=10000/, 'project entries must have an upper bound');
assert.match(js, /Object\.prototype\.hasOwnProperty\.call\(FORMAT_PRESETS,source\.format\)/, 'preset lookup must reject inherited object keys');
assert.match(js, /if\(file\.size>25\*1024\*1024\)/, 'backup import must enforce a file-size ceiling');
assert.match(js, /if\(library\.books\.length>=100\)/, 'single-book imports must respect the library limit');
assert.match(html, /knowledge-studio\.css\?v=([^"]+)/);
assert.match(html, /knowledge-studio\.js\?v=([^"]+)/);
assert.equal(html.match(/knowledge-studio\.css\?v=([^"]+)/)?.[1], html.match(/knowledge-studio\.js\?v=([^"]+)/)?.[1], 'CSS and JavaScript cache tokens must stay in sync');


assert.doesNotMatch(js, /const originalRender=render/, 'the canonical renderer must not be monkey-patched');
assert.doesNotMatch(js, /refreshBookSelector|bookSwitcher|activeBookName/, 'removed book-switcher controls must not leave dead functions or references');
assert.doesNotMatch(js, /if\(!searchTerm\)return;const q=searchTerm\.toLowerCase\(\)/, 'search must not retain a no-op listener');
for (const obsolete of ['brand-mark','welcome','welcome-rule','stats','stat','plain-input','add-block','preview-mode','book-switcher','home-safe-dashboard','monograph-folder-divider']) {
  assert.doesNotMatch(css, new RegExp('\\.' + obsolete + '(?:[\\s:{.#]|$)'), 'obsolete CSS selector must be removed: ' + obsolete);
}

const menuActions = [...html.matchAll(/data-menu-action=["']([^"']+)["']/g)].map(match => match[1]);
const handledMenuActions = [...js.matchAll(/action==='([^']+)'/g)].map(match => match[1]);
assert.equal(new Set(menuActions).size, menuActions.length, 'menu action identifiers must be unique');
for (const action of menuActions) {
  assert.ok(handledMenuActions.includes(action), 'menu action has no runtime handler: ' + action);
}
assert.ok(html.indexOf('id="workspaceMenuDetails"') < html.indexOf('id="workspaceMenuOverlay"'), 'menu panel must be nested in the native disclosure');
assert.doesNotMatch(js, /\b(?:alert|prompt)\s*\(/, 'native alert/prompt dialogs must not be introduced');
console.log('Knowledge static smoke checks passed.');

assert.equal((js.match(/function save\(\)/g) || []).length, 1, 'there must be one canonical save implementation');
assert.doesNotMatch(js, /save=function|renderHome=function|enhanceHomeWorkflow/, 'storage and home rendering must not be monkey-patched');
assert.match(js, /function renderWorkflowPanel\(\)/, 'the editorial workflow must be a normal render helper');

assert.match(js, /function confirmDialog\(/, 'destructive actions must use the branded confirmation dialog');
assert.doesNotMatch(js, /\bconfirm\(/, 'native browser confirmation dialogs must not remain');

assert.equal((js.match(/await confirmDialog\(/g) || []).length, 9, 'all nine destructive confirmation flows must await the branded dialog');

assert.match(js, /let bookIsOpen=false/, 'library and active-editor states must be distinct');
assert.match(js, /function showLibraryWorkspace\(/, 'the library landing state must be reachable');
assert.match(js, /if\(!bookIsOpen\|\|!activeBook\(\)\)\{toast\('Open a publication before creating a chapter\.'/,'chapter creation must require an open publication');
assert.match(js, /if\(!bookIsOpen\|\|!activeBook\(\)\)\{toast\('Open a publication before creating a group\.'/,'group creation must require an open publication');
assert.match(js, /if\(!bookIsOpen\|\|!activeBook\(\)\)\{toast\('Open a publication before creating an entry\.'/,'entry creation must require an open publication');
assert.match(js, /function renderLibraryWorkspace\(/, 'the library must have a dedicated landing screen');
assert.match(js, /button\.addEventListener\('click',event=>\{event\.preventDefault\(\);event\.stopPropagation\(\);if\(button\.disabled\)return;/, 'menu actions must have direct click handlers');
assert.match(js, /closeButton\.addEventListener\('click'/, 'menu close control must have a direct click handler');
assert.match(css, /\.app\.library-mode \.sidebar\{display:none!important\}/, 'editing sidebar must be absent in library mode');

assert.match(css, /\.app\.library-mode \.layout\{grid-template-columns:minmax\(0,1fr\)\}/, 'library landing must reclaim the full workspace width when the sidebar is removed');
