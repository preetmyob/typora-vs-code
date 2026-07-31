# AGENTS.md

Project context for AI coding agents working in this repository.

## Project Overview

**Typora Markdown Editor** — a VS Code extension that opens markdown files in [Typora](https://typora.io/) directly from the editor via a toolbar button or keyboard shortcut. The goal is zero-friction external editing without VS Code's split-screen preview.

- **Publisher**: `typora-vscode`
- **Extension ID**: `typora-markdown-editor`
- **VS Code minimum**: `^1.75.0`
- **License**: MIT

## Tech Stack

| Layer | Tool |
|-------|------|
| Language | TypeScript 5 (strict mode) |
| Runtime | VS Code Extension Host (Node.js) |
| Build | `tsc` → `out/` |
| Unit tests | Jest + ts-jest, Gherkin BDD via jest-cucumber, property-based via fast-check |
| Integration tests | @vscode/test-cli + @vscode/test-electron (isolated Electron instance) |
| Packaging | @vscode/vsce |

## Repository Layout

```
src/
  extension.ts          # Single-file extension entry point (activate/deactivate)
test/
  __mocks__/vscode.ts   # Jest mock of the vscode module
  extension.test.ts     # Unit tests
out/                    # Compiled JS (gitignored)
.kiro/                  # Kiro specs, steering docs, and hooks
.vscode-test.mjs       # Integration test config (@vscode/test-cli)
jest.config.js          # Jest config for unit tests
tsconfig.json           # TypeScript config
package.json            # Extension manifest + npm scripts
```

## Key Commands

```bash
npm run compile          # Compile TypeScript → out/
npm test                 # Run unit tests (Jest)
npm run test:watch       # Jest in watch mode
npm run test:integration # Integration tests (downloads isolated VS Code)
npm run package          # Build .vsix
npm run publish          # Publish to marketplace
```

## Architecture

The extension is a single module (`src/extension.ts`) with these internal responsibilities:

1. **Command registration** — registers `typora-markdown-editor.openInTypora`
2. **File validation** — checks languageId or extension (.md, .markdown)
3. **Unsaved changes handling** — prompts Save / Discard / Cancel
4. **Typora discovery** — checks custom config path, then platform defaults
5. **Process launch** — `spawn` with detached stdio (macOS uses `open -a`)

### Platform behaviour

| Platform | Discovery paths | Launch method |
|----------|----------------|---------------|
| macOS | `/Applications/Typora.app` | `open -a <path> <file>` |
| Windows | `C:\Program Files\Typora\Typora.exe`, `%LOCALAPPDATA%\Programs\Typora\Typora.exe` | `spawn(exe, [file])` |
| Linux | `/usr/bin/typora`, `/usr/local/bin/typora`, `~/.local/bin/typora` | `spawn(exe, [file])` |

## Configuration (contributes.configuration)

| Setting | Type | Default | Purpose |
|---------|------|---------|---------|
| `typora-markdown-editor.typoraPath` | string | `""` | Custom path to Typora executable |
| `typora-markdown-editor.showEditorButton` | boolean | `true` | Show/hide the toolbar button |

## Testing Philosophy

- **TDD** (red-green-refactor) is the expected workflow.
- All tests use **Gherkin BDD syntax** via jest-cucumber.
- **Property-based tests** use fast-check with ≥100 iterations (≥50 for integration).
- Unit tests mock `vscode` via `test/__mocks__/vscode.ts`.
- Integration tests compile TS first, then run in an isolated VS Code instance.
- Target coverage: 80%+ branches/functions/lines/statements.

## Coding Standards

- **Naming**: camelCase variables/functions, PascalCase classes, UPPER_SNAKE_CASE constants, kebab-case files.
- **Style**: Modular, small focused functions, no obvious comments.
- **Security**: Use `spawn` with argument arrays (never shell concatenation), validate file paths with `path.join`, validate all user input.
- **Dependencies**: Zero production dependencies — everything is devDependencies. Audit with `npm audit` before releases.
- **Branching**: Feature branches off `main`, merge after tests pass.
- **Commits**: Present-tense summary ≤50 chars, body if needed, reference issues.

## Security Notes

- No webviews (eliminates XSS surface).
- No network calls or secrets required.
- Process spawning uses `spawn` with explicit argument arrays to prevent injection.
- Custom path config is validated for existence before use.
- Error messages shown to users are generic; details go to the output channel.

## Correctness Properties (from design spec)

These properties should hold for all valid inputs — they guide property-based tests:

1. Launch command passes correct file path to Typora
2. All paths converted to absolute form before launch
3. Button visible when markdown file is active (and setting enabled)
4. Non-markdown files hide button; shortcut shows info message
5. Language mode `markdown` recognized regardless of file extension
6. Dirty files trigger save/discard/cancel prompt before launch
7. Save choice → file saved then Typora launched
8. Discard choice → Typora launched with last-saved version
9. Cancel choice → operation aborted, no launch
10. Custom path used as fallback when defaults not found
11. Custom path overrides default search when set
12. Disabling button setting hides button but keeps shortcut functional
