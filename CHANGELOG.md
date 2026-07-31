# Change Log

All notable changes to the "Typora Markdown Editor" extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2026-07-31

### Added
- Extension icon on the VS Code Marketplace and Extensions sidebar
- Gallery banner with dark theme for marketplace listing
- Banner image at the top of README for branded first impression
- Custom Typora-branded toolbar button icon (replaces generic codicon)

### Changed
- `.vscodeignore` updated to exclude design source files from package

---

## [0.1.0] - 2024-01-15

### Added

#### Core Features
- Open markdown files in Typora directly from VS Code
- Editor toolbar button for quick access to Typora
- Keyboard shortcut support (`Ctrl+Shift+T` / `Cmd+Shift+T`)
- Automatic markdown file detection by extension (`.md`, `.markdown`) and language mode

#### File Handling
- Smart unsaved changes handling with Save/Discard/Cancel options
- Automatic file path validation
- Support for workspace-relative and absolute file paths
- Graceful handling of untitled documents

#### Cross-Platform Support
- Windows support with file association and PATH-based launching
- macOS support with `open -a typora` command
- Linux support with PATH-based launching
- Platform-specific default Typora path detection

#### Configuration
- `typora-markdown-editor.typoraPath` - Custom Typora executable path
- `typora-markdown-editor.showEditorButton` - Toggle editor button visibility
- Customizable keyboard shortcuts through VS Code settings

#### Error Handling
- Clear error messages for common issues (Typora not found, invalid file types)
- Detailed error logging to Output channel
- Action buttons in error notifications for quick access to settings
- Graceful fallback when custom Typora path is invalid

#### User Experience
- Context-aware button visibility (only shows for markdown files)
- Real-time button visibility updates on editor and configuration changes
- Informative messages for non-markdown files
- Output channel for debugging and error tracking

### Technical Details
- Built with TypeScript and VS Code Extension API
- Comprehensive test coverage with 165+ passing tests
- Property-based testing for core functionality
- BDD/Gherkin syntax for test specifications
- Modular architecture with dependency injection
- Clean separation of concerns across components

### Requirements
- Visual Studio Code 1.75.0 or higher
- Typora installed on your system

---

## Future Releases

### Planned Features
- Support for opening multiple files simultaneously
- Integration with Typora's command-line options
- Custom launch arguments configuration
- File watcher for external changes
- Workspace-level configuration support

---

[1.2.0]: https://github.com/typora-vscode/typora-markdown-editor/releases/tag/v1.2.0
[0.1.0]: https://github.com/typora-vscode/typora-markdown-editor/releases/tag/v0.1.0
