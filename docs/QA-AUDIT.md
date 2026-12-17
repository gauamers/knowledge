# Knowledge Studio — Code audit

Date: 2026-12-17

## Scope

Reviewed the current `index.html`, external stylesheet, and application runtime. This was a static code audit: syntax parsing, asset-path checks, static ID checks, and targeted inspection of startup, navigation, editor activation, library management, import/export, and workflow wiring.

## Confirmed defects found and corrected

1. **Two-tap writing activation**
   - Locked `contenteditable` elements stopped matching the field detector after their editable state was changed to false.
   - Programmatic autofocus in modals, the navigation search, and newly created sections could bypass the intended first-touch state.
   - The second activation could fail to reopen the virtual keyboard if the field was already focused.
- Programmatic autofocus could focus a newly inserted field before the MutationObserver locked it.
   - Corrected field detection, retained the managed-field marker while locked, restored the original contenteditable mode, synchronously locks on focusin, removed automatic focus from writing fields, and added a controlled blur/refocus handoff on the second activation.
   - Original read-only and disabled fields are not converted into editable fields.

2. **Library backup import**
   - Header cleanup removed the hidden file input along with obsolete visible controls.
   - The menu's Import action therefore referenced a missing element.
   - The hidden file input is now preserved, and empty library backups are rejected before changing application state.

3. **Editorial workflow**
   - Workflow injection targeted a legacy `.stats` element that no longer exists in the redesigned home page.
   - Several workflow actions referenced header buttons that the new two-button header intentionally removes.
   - The panel now inserts into the current home layout and dispatches actions directly to current application functions.

4. **Empty-home shortcuts**
   - The empty-home design and library cards referenced obsolete header button IDs.
   - They now call the relevant functions directly.

8. **Stale browser assets**
   - Added version query strings to the CSS and JavaScript asset URLs so browsers are less likely to reuse an older cached runtime after deployment.

5. **Structured JSON export**
   - The export action depended on the legacy header backup button, which is removed by the menu design.
   - It now downloads a standalone single-book JSON backup directly.

6. **Markdown and CSV line breaks**
   - Export strings contained escaped backslash-n text rather than actual newline characters.
   - Corrected the export line-break sequences.

7. **Import validation**
   - An empty multi-book backup could leave the application without an active book.
   - Empty library backups are now rejected.

## Static checks

- JavaScript parses successfully with the JavaScript Function constructor.
- The HTML references the separated CSS and JavaScript assets.
- No large inline style or script blocks remain in the HTML shell.
- Required static application IDs exist and are unique.
- The workflow, import picker, JSON export, and two-tap activation safeguards are checked by `tests/smoke-check.mjs`.
- A GitHub Actions workflow is configured to run these checks on pushes and pull requests to `main`. GitHub Actions run #5 executed the `Run static smoke checks` step successfully; the job was still completing its cleanup steps when last inspected.
- Asset URLs include a version query to reduce stale browser-cache behaviour.

## Not yet verified

- Real Android virtual-keyboard behaviour. A headless syntax check cannot prove that a specific Android keyboard opens only on the second physical tap.
- Full browser interaction flows for creating, editing, duplicating, deleting, importing and exporting books.
- Print/PDF pagination and layout fidelity across browsers.
- The live GitHub Pages deployment and its served asset responses. The deployed page could not be fetched during this audit, so a persistent blank screen may still involve deployment configuration, a stale deployment, or a browser/network asset-loading failure.

## Data safety

The application continues to use browser localStorage. The audit did not intentionally clear, migrate, or overwrite the user's local browser data. Export a library backup before any future storage migration.


## Follow-up audit — 2026-12-17

- The latest published commit's CI run was inspected. JavaScript syntax passed, but the smoke suite failed because its menu-cleanup assertion still expected the previous button-based implementation. The assertion was stale: the current trigger is the native `details` wrapper.
- The menu panel is now semantic HTML inside the native `details` element rather than markup injected by JavaScript. This allows the panel to become visible independently of the menu initialisation routine. JavaScript binds to the one canonical panel instead of generating a duplicate.
- Removed the superseded first set of menu CSS rules. The active menu styles now have one authoritative definition.
- CSS and JavaScript asset URLs now share one release token so the browser requests a matched pair.
- Removed an unused legacy-save alias.
- A fresh CI run and real-browser interaction testing are still required. Static checks do not certify Android keyboard behaviour, visual layout, or print pagination.

- Follow-up data-integrity pass: project import and library loading now normalise nested chapters, groups, entries and content blocks while retaining unknown fields; invalid page-format/template values receive safe defaults.
- Stale active-book IDs now fall back to a valid publication. Library backups preserve the example-book seeding flag so importing a backup does not unexpectedly recreate sample books that were deliberately deleted.
