# Knowledge — Editorial Knowledge Studio

Knowledge is a browser-based workspace for building structured, long-form reference books and visual knowledge publications.

## Current capabilities

- A multi-book library with independent publications.
- Two fixed editorial models:
  - **Lexical Compendium** — broad coverage with concise entries.
  - **Lexical Monograph** — one principal word per folder, with multiple ordered analysis pages.
- Chapter → group/folder → entry/page → section hierarchy.
- Editable section headings and content, with per-section width, alignment, typeface and text size.
- Single- or two-column page composition.
- Six physical page formats and five visual editorial templates.
- Chapter/folder sorting, full-text search, entry duplication and reordering.
- Publication preview, page navigation, zoom and browser print/PDF export.
- Markdown, CSV and JSON export, plus whole-library backup and restore.
- Guided tutorial, editorial workflow and quality-audit tools.
- Optional two-tap writing activation for text fields.

## Run locally

Open `index.html` in a modern browser, or serve the repository with any static HTTP server. No package installation, build step or server-side runtime is required.

## Test

With Node.js 22 or later:

```bash
node tests/smoke-check.mjs
```

GitHub Actions runs the same static smoke checks on pushes and pull requests to `main`.

## Storage and backups

Books and editor preferences are stored in the browser's `localStorage`. They are not synchronised to a cloud account and are not automatically shared between browsers or devices. Export a library backup regularly and keep a copy outside the browser.

The application retains the legacy `knowledge-studio-v1` project key as a compatibility mirror while the multi-book library uses `knowledge-studio-library-v3`.

## Project map

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the data model, asset responsibilities and maintenance rules. See [docs/QA-AUDIT.md](docs/QA-AUDIT.md) for the latest verified checks and known limitations.
