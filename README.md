![Typora Markdown Editor](design-artefacts/banner.png)

# Typora Markdown Editor for VS Code

Open markdown files in [Typora](https://typora.io/) directly from Visual Studio Code with a single click or keyboard shortcut.

## Features

- **Quick Access**: Open markdown files in Typora with one click from the editor toolbar
- **Keyboard Shortcut**: Use `Ctrl+Shift+M` (Windows/Linux) or `Cmd+Shift+M` (macOS) to launch Typora
- **Smart File Handling**: Automatically prompts to save unsaved changes before opening in Typora
- **Cross-Platform**: Works seamlessly on Windows, macOS, and Linux
- **Configurable**: Customize Typora path and button visibility to match your workflow

## Installation

1. Install [Typora](https://typora.io/) on your system
2. Install this extension from the VS Code Marketplace
3. Open any markdown file and start using Typora!

## Usage

### Opening Files in Typora

1. **Editor Button**: Click the "Open in Typora" button in the editor toolbar when viewing a markdown file
2. **Keyboard Shortcut**: Press `Ctrl+Shift+M` (Windows/Linux) or `Cmd+Shift+M` (macOS)

### Unsaved Changes

If your markdown file has unsaved changes, the extension will prompt you with three options:
- **Save**: Save the file and open it in Typora
- **Discard**: Open the last saved version in Typora without saving current changes
- **Cancel**: Abort the operation

## Configuration

Access settings via `File > Preferences > Settings` and search for "Typora Markdown Editor".

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `typora-markdown-editor.typoraPath` | string | `""` | Custom path to Typora executable (auto-detect if empty) |
| `typora-markdown-editor.showEditorButton` | boolean | `true` | Show/hide the toolbar button (shortcut still works when hidden) |

### Example Paths

- **Windows**: `C:\Program Files\Typora\Typora.exe`
- **macOS**: `/Applications/Typora.app`
- **Linux**: `/usr/bin/typora`

## Supported File Types

The extension recognizes markdown files by:
- File extension: `.md`, `.markdown`
- VS Code language mode: `markdown`

## Troubleshooting

### "Typora not found" Error

1. Verify Typora is installed on your system
2. Configure a custom Typora path in extension settings
3. Restart VS Code after installation

### Button Not Visible

1. Ensure you have a markdown file open (`.md` or `.markdown` extension)
2. Check that `typora-markdown-editor.showEditorButton` is `true` in settings
3. Try changing the file's language mode to "Markdown" via the status bar

### Keyboard Shortcut Not Working

1. Ensure you have a markdown file open
2. Check for conflicts in `File > Preferences > Keyboard Shortcuts`
3. Search for `typora-markdown-editor.openInTypora` to view or reassign

### File Not Opening in Typora

1. Save untitled documents before opening in Typora
2. Ensure the file has a valid file path (not a virtual document)
3. Check the Output panel (`View > Output > Typora Markdown Editor`) for error details

## Requirements

- Visual Studio Code 1.75.0 or higher
- Typora installed on your system

## Known Limitations

- Untitled documents must be saved before opening in Typora
- Virtual documents (e.g., from other extensions) are not supported

## Release Notes

See [CHANGELOG.md](CHANGELOG.md) for detailed release notes.

## Contributing

Found a bug or have a feature request? Please open an issue on our [GitHub repository](https://github.com/typora-vscode/typora-markdown-editor).

## License

MIT
