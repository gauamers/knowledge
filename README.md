# Knowledge · Editorial Studio

Knowledge is a local-first editorial workspace for building dictionaries, visual encyclopedias, connector monographs and research books.

## Start
Open `index.html` in a modern browser or publish the repository with GitHub Pages. No build step, framework, server or account is required.

## Editorial models
- **Lexical Compendium:** broad lexical coverage with concise entries and quick reference.
- **Lexical Monograph:** one principal word or connector per folder, with multiple ordered pages inside each folder. Alphabetical sorting affects folders only.

The model is fixed when a publication is created. Create a separate publication to use the other model.

## Included
- Independent multi-book local library with two editable starter examples.
- Chapter → folder → entry hierarchy.
- Entry definitions, extended meanings and configurable editorial sections.
- Section typography, alignment and one/two-column options.
- Page format and editorial template settings.
- Full-book preview and browser Print / Save PDF.
- JSON library backup export/import, duplicate and delete publication.
- Autosave, page-exit save flush, keyboard save shortcut and input limits.
- Single document-level action dispatcher for reliable button handling.

## Data
Publications are stored in browser `localStorage`. Data does not automatically sync across devices. Export backups regularly. Importing a library backup replaces the current local library after confirmation.

## Verification
Run `npm ci`, `npx playwright install --with-deps chromium`, then `npm test`. The browser suite exercises actual menu, modal, library, editor, import/export and preview interactions.
