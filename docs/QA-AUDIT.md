# Knowledge Studio — Current QA audit

**Audit date:** 17 December 2026  
**Repository:** `gauamers/knowledge`  
**Branch reviewed:** `main`

## Scope

Reviewed the current repository versions of `index.html`, `assets/scripts/knowledge-studio.js`, `assets/styles/knowledge-studio.css`, the smoke tests, architecture notes and GitHub Actions workflow. This is a source-level and CI audit, not a full browser certification.

## Corrections made in this audit

1. **Menu markup and behaviour**
   - Moved the complete menu panel into the static HTML inside the native `details/summary` control.
   - JavaScript now binds to that one panel; it no longer creates a second copy of the menu at runtime.
   - Kept all ten menu actions and verified that each has a corresponding handler.
   - Consolidated the superseded first menu-style block.

2. **Stale and unused code**
   - Removed an input listener that computed search matches but never used the result.
   - Removed the renderer monkey-patch. Entry metadata tools now attach through the canonical render function.
   - Removed the obsolete book-switcher updater and references to the retired `bookSwitcher` and `activeBookName` elements. The menu's publication selector is populated when the native menu opens.
   - Removed the unused legacy-save alias.
   - Removed confirmed orphaned CSS for the retired welcome/stats layout, old add-block control, old book switcher, old preview mode, old home recovery wrapper, and unused monograph folder divider.

3. **Asset consistency**
   - CSS and JavaScript now use the same release query token in `index.html` (`20261217-audit4` after the canonical renderer/persistence refactor).
   - The smoke suite checks that the tokens remain synchronised.

4. **Data integrity**
   - Project normalisation now repairs missing chapter, group, entry and content-block arrays and IDs, while retaining additional fields.
   - Invalid format, template and block-style values receive safe defaults.
   - A stale active-book ID now falls back to a valid book.
   - Whole-library backups preserve the example-book seeding flag. Restoring an older backup without that flag does not silently recreate deleted sample publications.

5. **Automated checks**
   - Updated stale menu assertions to match the native disclosure architecture.
   - Added checks for static menu markup, menu action wiring, asset-token synchronisation, data normalisation, retired code and orphaned selectors.

## Verified

- JavaScript syntax parses successfully.
- Static HTML IDs are unique.
- The HTML references the separated CSS and JavaScript assets.
- CSS and JavaScript release tokens match.
- The menu panel exists in the HTML before runtime initialisation.
- All ten menu actions are present and have handlers.
- The project/library integrity assertions pass.
- The smoke suite passed in GitHub Actions **run #85**, on commit `9f3ffc5d2ffe6e8d761b95b8fcfe1ddbfb0d3855`. The expanded suite verifies all ten menu actions, all nine asynchronous destructive confirmations, paired asset tokens, data normalisation, direct menu bindings, library/editor separation and the full-width library layout.

## Known limitations and remaining checks

- **Real browser interactions are not yet certified.** Creating, editing, duplicating, deleting, switching, importing and exporting should still be exercised in a browser.
- **Android two-tap keyboard behaviour remains unverified.** Static tests cannot confirm the behaviour of a physical touch sequence or a particular mobile keyboard.
- **Print/PDF pagination and page dimensions still need inspection** in desktop and mobile browsers.
- **Live GitHub Pages delivery has not been independently verified.** Matching source asset tokens do not prove that the published site is serving the latest commit.
- Destructive actions now use the same branded modal system as the editor. Native browser confirmation dialogs have been removed.
- A source scan found no remaining unreferenced CSS class selectors beyond fragments of the Google Fonts URL. The stylesheet retains responsive cascade overrides where they are currently needed; this audit did not flatten every responsive override into a single rule.
- Data remains in browser `localStorage`; there is no cloud synchronisation.

## Data safety

No browser storage was cleared or migrated during this audit. Existing content is retained through the normalisation path. Before any future storage migration, export a library backup and keep it outside the browser.

- Additional architecture cleanup: consolidated persistence into one canonical `save()` implementation and moved the editorial workflow into a normal `renderWorkflowPanel()` helper. Neither storage nor home rendering is monkey-patched now.

## Follow-up: library/editor separation and menu interaction

- Added an explicit `bookIsOpen` runtime state. A stored last-active publication is not treated as an open editing session.
- Startup now presents the library landing screen. The user must choose **Open publication** or create a new book before chapter, group, entry, design or preview actions become available. Missing or stale active-book IDs no longer silently select the first publication.
- The chapter-creation command is guarded in JavaScript as well as being absent from the library landing screen. Group and entry creation have equivalent guards.
- Rebuilt menu interaction using direct listeners on the close control and each menu action instead of relying on delegated `closest()` event handling.
- The menu now marks book-dependent actions disabled when no publication is open. Its publication selector includes an explicit no-selection state.
- Added a dedicated library landing screen with open, duplicate, delete and create actions. The editing sidebar is removed from that state.
- Static checks cover the new state transitions and direct event bindings. Real-device browser interaction still requires manual verification.


## Follow-up: adversarial import and storage hardening

**Implementation batch:** 17 December 2026

- Added a canonical identifier normaliser for imported chapters, groups, entries, blocks and books. IDs are restricted to an HTML-attribute-safe character set and duplicates are regenerated across the complete project hierarchy.
- Normalisation now ignores malformed array/object records rather than assuming every imported row is valid.
- Added explicit ceilings for chapter, group, entry and block counts; individual text fields; and a 20 MiB aggregate text budget per project. These limits reduce denial-of-service risk from pathological backups.
- Format and template keys now use own-property checks, rejecting inherited object keys such as `__proto__` and `constructor`.
- Library loading now filters malformed book records, caps the number of publications, repairs IDs and normalises each project before rendering.
- Backup import now validates the file object, rejects files over 25 MiB, handles malformed JSON with a clear error, rejects malformed roots, caps imported library size, and checks whether the resulting library was persisted.
- The canonical library write is no longer reported as failed solely because the legacy compatibility mirror could not be written. The canonical library key remains the source of truth.
- Added a Node adversarial regression suite with malformed payload probes and 250 generated collision/size cases; wired it into GitHub Actions.
- Updated cache-busting tokens so the hardened JavaScript is not hidden behind an older cached asset.

### Verification boundary

- JavaScript parser check passed before the commit.
- The adversarial suite and static smoke suite are now part of CI; their current run must complete before this batch is marked CI-verified.
- No claim is made about real-browser interaction, Android keyboard behaviour, or print output until those are exercised on actual browsers.


## Follow-up: expanded editorial quality audit

- The Studio Quality Audit now checks duplicate internal identifiers, duplicate entry titles within a folder, duplicate group titles within a chapter, empty chapters/groups/pages, placeholder headings, missing lexical categories, missing definitions and meanings, missing source metadata, unusually long sections, and unsupported section display settings.
- Diagnostics distinguish warnings from editorial suggestions and retain entry links where a correction can be made in context.
- The audit remains advisory: an empty field is not automatically a defect, and the user retains control over editorial decisions.


## Follow-up: safe spreadsheet exports

- CSV cells now neutralise formula-leading values (including values beginning with whitespace followed by `=`, `+`, `-` or `@`) before quoting and escaping. This reduces spreadsheet formula-injection risk when exported metadata is opened in spreadsheet software.
- Added regression coverage for common formula prefixes and ordinary text preservation.


## Follow-up: autosave lifecycle reliability

- Debounced autosave now clears its timer reference after execution.
- Pending edits are synchronously flushed on `pagehide` and when the document becomes hidden, reducing the chance of losing the final 350 ms of edits when a user switches apps or closes the tab.
- The structural audit's duplicate-ID navigation is restricted to entry IDs; duplicate chapter/group/block diagnostics remain informational rather than navigating to an unrelated entry.


## Verification update

- GitHub Actions quality run **#111** passed on commit `c3006ccc36bb3b7d1939d47cd8daf1ecdfdfa696`. Both the static smoke suite and adversarial data suite completed successfully.
- The autosave lifecycle and audit-navigation source changes also passed the preceding quality runs **#109** and **#110**.
- GitHub Pages deployment for the latest documentation/cache-bust commit was still pending at the time of this update. A successful CI run does not, by itself, certify that the published site has finished deploying.
