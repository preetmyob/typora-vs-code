## Context

See proposal.md for motivation. The `design-artefacts/` directory already contains:
- `icon.svg` / `icon.png` (128×128) — extension icon
- `icon-512.png` — high-res variant for marketing materials
- `banner.svg` / `banner.png` — marketplace/README hero banner

The `resources/` directory contains:
- `typora-icon-dark.svg` / `typora-icon-light.svg` — 16×16 toolbar button icons (dark/light theme variants)

The VS Code extension manifest (`package.json`) requires an `icon` field pointing to a relative PNG path that gets included in the `.vsix` package. The marketplace also supports a `galleryBanner` object for header theming. Commands support a theme-aware icon object with `light` and `dark` SVG paths.

## Goals / Non-Goals

**Goals:**
- Extension appears with its branded icon on the Marketplace and in VS Code's Extensions sidebar
- Marketplace listing has a themed banner header
- README displays the banner for a polished first impression
- Editor toolbar button uses the custom Typora-branded icon instead of the generic codicon
- Packaged `.vsix` includes only the necessary PNG icon (not all design source files)

**Non-Goals:**
- Redesigning or regenerating the icon/banner artwork (assets already exist)
- Adding a webview or in-extension branding

## Decisions

1. **Icon path**: Use `design-artefacts/icon.png` (128×128) as the `icon` field in `package.json`.
   - Alternative: Copy to root as `icon.png` — rejected to avoid duplication; the relative path from manifest root works fine.

2. **Gallery banner**: Use a dark theme with a color sampled from the Typora brand palette to keep the header visually coherent.
   - Alternative: Light theme — rejected because dark themes show icon art better in marketplace listings.

3. **README banner**: Add `![Banner](design-artefacts/banner.png)` at the top of README.md.
   - The PNG renders on GitHub and the Marketplace; SVG is less reliably rendered.

4. **`.vscodeignore` update**: Exclude all SVG source files and the 512px variant since only `icon.png` and `banner.png` are needed at runtime/marketplace. Actually, only the `icon` field file is bundled; the README image is served from the repo, so we can exclude `design-artefacts/` entirely from the `.vsix` and rely on the `icon` field copy. However, `vsce` resolves the `icon` path relative to the package root, so `design-artefacts/icon.png` must remain in the package. Exclude only SVGs and the 512px PNG.

5. **Toolbar button icon**: Replace `"icon": "$(open-preview)"` with `{ "light": "resources/typora-icon-light.svg", "dark": "resources/typora-icon-dark.svg" }` for theme-aware branding.
   - Alternative: Keep the codicon — rejected because the extension now has a full brand identity and the toolbar should match.

## Risks / Trade-offs

- [Risk] `design-artefacts/icon.png` increases `.vsix` size slightly (~few KB) → Acceptable; PNG icons are tiny.
- [Risk] If the icon path changes later, `package.json` needs updating → Low probability; the folder is stable.
- [Risk] Custom toolbar SVGs won't inherit codicon theming → Mitigated by providing explicit light/dark variants.
