# Typora Markdown Editor for VS Code

Open markdown files in [Typora](https://typora.io/) directly from Visual Studio Code with a single click or keyboard shortcut.

## Features

- **Quick Access**: Open markdown files in Typora with one click from the editor toolbar
- **Keyboard Shortcut**: Use `Ctrl+Shift+T` (Windows/Linux) or `Cmd+Shift+T` (macOS) to launch Typora
- **Smart File Handling**: Automatically prompts to save unsaved changes before opening in Typora
- **Cross-Platform**: Works seamlessly on Windows, macOS, and Linux
- **Configurable**: Customize Typora path and button visibility to match your workflow

## Installation

1. Install [Typora](https://typora.io/) on your system
2. Install this extension from the VS Code Marketplace
3. Open any markdown file and start using Typora!

## Usage

### Opening Files in Typora

There are two ways to open a markdown file in Typora:

1. **Editor Button**: Click the "Open in Typora" button in the editor toolbar when viewing a markdown file
2. **Keyboard Shortcut**: Press `Ctrl+Shift+T` (Windows/Linux) or `Cmd+Shift+T` (macOS)

### Unsaved Changes

If your markdown file has unsaved changes, the extension will prompt you with three options:
- **Save**: Save the file and open it in Typora
- **Discard**: Open the last saved version in Typora without saving current changes
- **Cancel**: Abort the operation

## Configuration

Access settings via `File > Preferences > Settings` and search for "Typora Markdown Editor".

### Available Settings

#### `typora-markdown-editor.typoraPath`

Custom path to the Typora executable. Leave empty to use the default installation location.

**Default**: `""` (auto-detect)

**Examples**:
- Windows: `C:\Program Files\Typora\Typora.exe`
- macOS: `/Applications/Typora.app`
- Linux: `/usr/bin/typora`

#### `typora-markdown-editor.showEditorButton`

Show or hide the "Open in Typora" button in the editor toolbar.

**Default**: `true`

**Note**: The keyboard shortcut remains functional even when the button is hidden.

## Platform-Specific Notes

### Windows

The extension uses the default file association to launch Typora. If Typora is not set as the default markdown editor, you can configure a custom path in settings.

### macOS

The extension uses the `open -a typora` command. Typora should be installed in the `/Applications` folder or configured via the custom path setting.

### Linux

The extension assumes `typora` is available in your PATH. If Typora is installed in a non-standard location, configure the custom path in settings.

## Supported File Types

The extension recognizes markdown files by:
- File extension: `.md`, `.markdown`
- VS Code language mode: `markdown`

## Troubleshooting

### "Typora not found" Error

**Solution**: 
1. Verify Typora is installed on your system
2. Configure a custom Typora path in extension settings
3. Restart VS Code after installation

### Button Not Visible

**Solution**:
1. Ensure you have a markdown file open (`.md` or `.markdown` extension)
2. Check that `typora-markdown-editor.showEditorButton` is set to `true` in settings
3. Try changing the file's language mode to "Markdown" via the status bar

### Keyboard Shortcut Not Working

**Solution**:
1. Ensure you have a markdown file open
2. Check for keyboard shortcut conflicts in `File > Preferences > Keyboard Shortcuts`
3. Search for `typora-markdown-editor.openInTypora` to view or customize the shortcut

### File Not Opening in Typora

**Solution**:
1. Save untitled documents before opening in Typora
2. Ensure the file has a valid file path (not a virtual document)
3. Check the Output panel (`View > Output > Typora Markdown Editor`) for error details

## Requirements

- Visual Studio Code 1.75.0 or higher
- Typora installed on your system

## Known Limitations

- Untitled documents must be saved before opening in Typora
- Virtual documents (e.g., from extensions) are not supported
- Network drive paths may require additional configuration on some systems

## Release Notes

See [CHANGELOG.md](CHANGELOG.md) for detailed release notes.

## Contributing

Found a bug or have a feature request? Please open an issue on our [GitHub repository](https://github.com/typora-vscode/typora-markdown-editor).

## Development

### Running Tests

Unit tests (Jest):
```bash
npm test
```

Integration tests (runs in an isolated VS Code instance via Electron):
```bash
npm run test:integration
```

This compiles TypeScript first, then launches a sandboxed VS Code instance with the extension loaded. Tests use Gherkin-style BDD features with `jest-cucumber` and property-based testing via `fast-check`.

### Debugging Integration Tests

Use the "Integration Tests" launch configuration in VS Code's Run and Debug panel. It compiles TypeScript automatically before launching.

### CI

```bash
npm run test:integration:ci          # macOS / Windows
npm run test:integration:ci:linux    # Linux (uses xvfb-run)
```

The `.vscode-test/` directory caches the downloaded VS Code binary between runs.

## License

MIT

## Acknowledgments

- [Typora](https://typora.io/) - A minimal markdown editor
- VS Code Extension API documentation and community

---

**Enjoy seamless markdown editing with Typora and VS Code!**
