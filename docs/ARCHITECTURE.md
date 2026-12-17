# Knowledge Studio architecture

## Current structure

```text
/
├── index.html
├── README.md
├── assets/
│   ├── styles/
│   │   └── knowledge-studio.css
│   └── scripts/
│       └── knowledge-studio.js
└── docs/
    └── ARCHITECTURE.md
```

## Responsibilities

- **index.html**: document metadata, application shell, semantic layout and asset loading. It should not become a dumping ground for application logic or large style blocks.
- **assets/styles/knowledge-studio.css**: visual system, responsive layouts, editor components, book templates, menu, landing page and interaction states.
- **assets/scripts/knowledge-studio.js**: current application runtime, data model, local persistence, rendering, library management, editor tools, export/import, menu and global writing activation.
- **docs/ARCHITECTURE.md**: project map and conventions.

## Runtime note

The JavaScript currently remains one classic script because its application state and many functions share a single closure. Splitting that closure into ES modules without first defining explicit interfaces would risk breaking the editor. The asset boundary is now separated; future refactoring should extract cohesive modules behind a small shared application API, in this order:

1. data model and storage;
2. book library and migration;
3. rendering and navigation;
4. editor and content blocks;
5. menu, tutorial and workflow;
6. import/export and print;
7. interaction accessibility, including two-tap writing activation.

## Change conventions

- Keep `index.html` lean and free of large inline CSS/JS.
- Put presentation changes in the stylesheet.
- Put behaviour in the JavaScript runtime.
- Keep durable technical documentation in `docs/`.
- Preserve existing localStorage keys and data shapes unless a migration is explicitly implemented.
- Do not introduce a build step or dependency merely to rearrange files.
- Verify JavaScript syntax after edits and test the published site on desktop and Android before claiming browser behaviour is verified.

## Deployment

The site uses relative asset paths so it can run from a GitHub Pages project URL as well as a local static server. No bundler or server-side runtime is required.
