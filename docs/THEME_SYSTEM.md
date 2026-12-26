# Personal Dictionary theme system

Personal Dictionary keeps theme identifiers in one registry and palette tokens in the shared theme stylesheet.

## Current themes

- `dark`: the default, pure-black interface.
- `light`: the light interface.

The Settings screen reads `THEME_REGISTRY`, so it displays every registered theme without a second hard-coded list. The `InterfaceTheme` type is derived from the registry keys, and the application applies the selected identifier through `document.documentElement.dataset.theme`.

## Adding another theme

1. Add a new key to `src/domain/theme-registry.ts` with its label, description, and preview identifier.
2. Add a matching `:root[data-theme="<id>"]` palette block to `src/styles/foundation/material-palette.css`. Define the shared tokens used by surfaces, text, borders, focus states, and semantic feedback.
3. Add a preview style for the new preview identifier in the same stylesheet.
4. Add or update a Settings test to verify that the new registry entry appears and can be selected.

No separate union or hard-coded Settings radio button is needed. The stored theme value is an identifier, so existing libraries remain compatible as the registry grows.

Keep the registry intentionally curated. New themes should change the complete interface palette coherently, not just the page background.
