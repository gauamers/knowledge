# Architecture

## Principles
1. One source of truth for library state.
2. One document-level click dispatcher for all `data-action` controls.
3. Explicit view state: library, editor and preview.
4. Publication-only actions require a valid active publication.
5. User content is inserted through text nodes or escaped markup, never trusted as HTML.
6. Imported data is rebuilt from an allow-listed schema and bounded before use.
7. Local persistence failures are visible rather than silently swallowed.

## State
`library.books` stores independent publications. `activeId` is the currently open publication. A publication contains chapters, chapters contain folders, folders contain ordered entries, and entries contain ordered editorial sections.

## Interaction
The sole delegated click listener resolves the nearest `[data-action]` control. It checks the disabled state, prevents accidental navigation, and dispatches to a single action switch. Native `dialog` elements provide modal semantics, focus handling and Escape dismissal. All action buttons have explicit `type=button`.

## Persistence
The canonical key is `knowledge-editorial-library-v1`. Writes are debounced and flushed on `pagehide` and document backgrounding. A failed write updates the visible status and displays an error.

## Import boundaries
- JSON file size maximum: 25 MiB.
- At most 100 publications, 100 chapters per book, 100 folders per chapter, 500 entries per folder and 40 sections per entry.
- Each field has an explicit character limit.
- Imported records are reconstructed into a known schema; arbitrary object properties and markup are not retained.
- IDs are regenerated on import.
- Format, template, model and layout values use enumerated allow-lists.

## Known limitations
- Browser localStorage is not a cloud database.
- Print pagination is delegated to the browser and should be inspected before professional printing.
- This static app does not provide concurrent editing or cross-device sync.
