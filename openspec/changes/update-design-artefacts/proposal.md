## Why

The extension's design artefacts (icon, banner) in `./design-artefacts` need to be updated and properly integrated into the project. Currently the `package.json` has no `icon` field and the marketplace listing has no banner configuration, meaning the extension appears with default VS Code branding. The existing assets in `design-artefacts/` should be referenced by the manifest and used in the README to give the extension a polished, recognizable identity on the marketplace.

## What Changes

- Wire up the extension icon in `package.json` so it appears on the VS Code Marketplace and in the Extensions sidebar
- Add a gallery banner color/theme to `package.json` for the marketplace listing header
- Reference the banner image in the README for a branded hero section
- Replace the generic `$(open-preview)` codicon on the editor toolbar button with the custom Typora-branded SVGs from `resources/`
- Ensure the correct icon variant (128×128 PNG) is included in the packaged `.vsix` (update `.vscodeignore` if needed)
- Keep SVG sources in `design-artefacts/` as the canonical editable assets; only the PNG derivatives are used at runtime

## Capabilities

### New Capabilities

_(none — no new behavioral capabilities)_

### Modified Capabilities

_(none — this is a branding/asset integration change with no spec-level behavior changes; `skip_specs: true` is set)_

## Impact

- `package.json` — adds `icon` field, `galleryBanner` configuration, and updates command icon to use custom SVG paths
- `README.md` — adds banner image at the top
- `.vscodeignore` — may need adjustment to include the icon PNG and resources in the package
- No code changes, no runtime behavior changes, no dependency additions
