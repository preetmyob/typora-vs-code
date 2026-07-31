## 1. Package Manifest Updates

- [x] 1.1 Add `"icon": "design-artefacts/icon.png"` field to `package.json`
- [x] 1.2 Add `"galleryBanner": { "color": "#1a1a1a", "theme": "dark" }` to `package.json`

## 2. README Branding

- [x] 2.1 Add banner image `![Typora Markdown Editor](design-artefacts/banner.png)` at the top of `README.md` (before the H1 heading)

## 3. Package Exclusions

- [x] 3.1 Update `.vscodeignore` to exclude `design-artefacts/*.svg` and `design-artefacts/icon-512.png` from the `.vsix` while keeping `design-artefacts/icon.png` and `design-artefacts/banner.png` included

## 4. Verification

- [x] 4.1 Run `npm run package` and inspect the resulting `.vsix` to confirm `design-artefacts/icon.png` is present and SVG/512px files are excluded

## 5. Toolbar Button Icon

- [x] 5.1 Update the command icon in `package.json` from `"$(open-preview)"` to `{ "light": "resources/typora-icon-light.svg", "dark": "resources/typora-icon-dark.svg" }`
- [x] 5.2 Ensure `resources/` directory is not excluded in `.vscodeignore`
