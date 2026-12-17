# Knowledge Studio — Architecture

## Repository structure

```text
/
├── index.html
├── README.md
├── assets/
│   ├── styles/
│   │   └── knowledge-studio.css
│   └── scripts/
│       └── knowledge-studio.js
├── docs/
│   ├── ARCHITECTURE.md
│   └── QA-AUDIT.md
├── tests/
│   └── smoke-check.mjs
└── .github/
    └── workflows/
        └── quality-check.yml
```

## Responsibilities

- **`index.html`** — document metadata, semantic application shell, static navigation-menu markup, preview shell, modal shells and asset loading. It contains no inline application script or stylesheet.
- **`assets/styles/knowledge-studio.css`** — visual tokens, responsive layouts, editor, menu, book templates, preview, dialogs and interaction states.
- **`assets/scripts/knowledge-studio.js`** — application state, data normalisation, persistence, library management, rendering, editing, navigation, search, preview, import/export and two-tap writing activation.
- **`tests/smoke-check.mjs`** — Node-based static checks for syntax, unique HTML IDs, asset synchronisation, menu wiring, data-integrity invariants and known retired code.
- **`.github/workflows/quality-check.yml`** — runs the smoke-check script on pushes and pull requests to `main`.
- **`docs/`** — maintained architecture and QA records.

## Data model

```text
Library
└── Book
    └── Chapter
        └── Group / principal-word folder
            └── Entry / publication page
                └── Content block / section
```

A book stores a fixed editorial `model`:

- `compendium` — broad lexical coverage with concise entries.
- `monograph` — a principal word/folder with multiple ordered pages.

A monograph's alphabetical option sorts folders only. It must not reorder pages inside a folder.

The library is stored under `knowledge-studio-library-v3`. The application also maintains `knowledge-studio-v1` as a legacy compatibility mirror. Editor preferences use `knowledge-studio-preferences-v2`.

Imported projects pass through `normaliseProject()`. It repairs malformed nested records, regenerates unsafe or duplicate identifiers, constrains text and collection sizes, enforces an aggregate text budget, normalises content-block settings, and supplies safe format/template/model defaults while retaining additional fields it does not own. Library loading filters malformed book records, caps the library size, and validates the active-book ID.

The two reference publications are seeded once. The library backup carries the seed-state flag so a restored library does not unexpectedly recreate reference books that were intentionally deleted.

## Runtime boundaries

The runtime remains a classic JavaScript file inside one closure. This is deliberate for now: the editor, storage and rendering functions share application state. Splitting it into modules before defining explicit interfaces would create unnecessary integration risk.

The navigation panel is static HTML inside a native `details/summary` disclosure. CSS controls its visible open state; JavaScript binds actions and synchronises the active publication selector. The menu does not depend on JavaScript constructing its own markup.

The renderer is canonical: entry metadata tools are installed as part of the normal render path. Avoid wrapping or monkey-patching the renderer or storage functions.

## Maintenance rules

1. Fetch the current version of every file before editing it. Never work from an old local or conversational copy.
2. Preserve the localStorage keys and stored user content. Any data-shape change must include a backward-compatible normalisation or explicit migration.
3. Keep one canonical implementation for each behaviour. Remove obsolete controls, handlers, styles and references rather than hiding them.
4. Keep HTML IDs unique. Every visible menu action must have a JavaScript handler.
5. When either CSS or JavaScript changes, update both asset query tokens in `index.html` to the same release token.
6. Put presentation in CSS, behaviour in JavaScript and durable technical explanations in `docs/`.
7. Run `node tests/smoke-check.mjs` and confirm the corresponding GitHub Actions run succeeds.
8. Do not claim browser, Android keyboard or print-layout verification from static checks alone.

## Deployment

The project is a static site with relative asset paths. It requires no bundler, package manager or server-side application. GitHub Pages can serve it from the repository's configured publishing source.


## Import and storage safety boundaries

- Backups larger than 25 MiB are rejected before parsing.
- Imported libraries are limited to 100 publications.
- Projects are limited to 200 chapters, 100 groups per chapter, 500 entries per group, 10,000 entries and 30,000 blocks in total, with a 20 MiB aggregate normalised text budget.
- Text fields are individually bounded; malformed non-text values fall back to safe defaults.
- Imported identifiers must match `[A-Za-z0-9_-]{6,80}` and are unique within each project hierarchy. Book IDs are unique within the imported library.
- Format/template names are checked as own properties, not inherited object keys.
- The canonical library key is authoritative. Failure to update the legacy compatibility mirror does not invalidate a successful canonical write.
- These are resource and data-integrity controls, not a substitute for browser security review or real-device testing.
