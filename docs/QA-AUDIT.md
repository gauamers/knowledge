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
- The smoke suite passed in GitHub Actions **run #69**, on commit `bb4dc810fefb6fb680b9f847ce3f165434e4839f`. The expanded suite verifies all ten menu actions, all eight asynchronous destructive confirmations, paired asset tokens, data normalisation and the absence of retired code/selectors.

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
