# Requirements Document

## Introduction

This document specifies requirements for a VS Code extension that enables developers to open markdown files in the Typora application directly from the editor. The extension provides a seamless workflow for editing markdown files externally without relying on VS Code's split-screen preview mode.

**Reference Documentation:** Official Typora command-line usage guide: https://support.typora.io/Use-Typora-From-Shell-or-cmd/

## Glossary

- **Extension**: The VS Code extension being developed
- **Typora**: External markdown editor application
- **Editor_Button**: Visual button displayed in the VS Code editor toolbar
- **Active_File**: The markdown file currently focused in the VS Code editor
- **Typora_Process**: The running instance of the Typora application

## Requirements

### Requirement 1: Open Markdown Files in Typora

**User Story:** As a developer, I want to open the current markdown file in Typora, so that I can edit it with a dedicated markdown editor without using VS Code's preview mode.

#### Acceptance Criteria

1. WHEN the user clicks the Editor_Button on a markdown file, THE Extension SHALL launch Typora_Process with the Active_File path
2. WHEN the user invokes the keyboard shortcut on a markdown file, THE Extension SHALL launch Typora_Process with the Active_File path
3. IF Typora is not installed on the system, THEN THE Extension SHALL display an error message indicating Typora is required
4. WHEN Typora_Process is launched, THE Extension SHALL pass the absolute file path to Typora

### Requirement 2: Display Editor Button

**User Story:** As a developer, I want to see a button in the editor toolbar when viewing markdown files, so that I can quickly access the Typora functionality.

#### Acceptance Criteria

1. WHEN a markdown file is the Active_File, THE Extension SHALL display the Editor_Button in the editor toolbar
2. WHEN a non-markdown file is the Active_File, THE Extension SHALL hide the Editor_Button
3. THE Editor_Button SHALL display an icon that clearly indicates external editing functionality
4. WHEN the Editor_Button is visible, THE Extension SHALL position it in the editor title menu area

### Requirement 3: Provide Keyboard Shortcut

**User Story:** As a developer, I want to use a keyboard shortcut to open markdown files in Typora, so that I can maintain my keyboard-focused workflow.

#### Acceptance Criteria

1. THE Extension SHALL register a keyboard shortcut command for opening files in Typora
2. WHEN the keyboard shortcut is invoked on a markdown file, THE Extension SHALL trigger the same behavior as clicking the Editor_Button
3. WHEN the keyboard shortcut is invoked on a non-markdown file, THE Extension SHALL display a message indicating the command only works with markdown files
4. THE Extension SHALL allow users to customize the keyboard shortcut through VS Code's keybinding settings

### Requirement 4: Handle File Types

**User Story:** As a developer, I want the extension to recognize all markdown file types, so that I can open any markdown file in Typora regardless of its extension.

#### Acceptance Criteria

1. WHEN a file has a .md extension, THE Extension SHALL recognize it as a markdown file
2. WHEN a file has a .markdown extension, THE Extension SHALL recognize it as a markdown file
3. WHEN a file has the markdown language mode set in VS Code, THE Extension SHALL recognize it as a markdown file
4. WHEN a file is not a markdown file, THE Extension SHALL disable the open-in-Typora functionality

### Requirement 5: Handle Unsaved Changes

**User Story:** As a developer, I want to be notified about unsaved changes before opening in Typora, so that I don't lose my work or create conflicts.

#### Acceptance Criteria

1. WHEN the Active_File has unsaved changes and the user attempts to open in Typora, THE Extension SHALL prompt the user to save changes first
2. WHEN the user chooses to save changes, THE Extension SHALL save the file and then launch Typora_Process
3. WHEN the user chooses to discard changes, THE Extension SHALL launch Typora_Process with the last saved version
4. WHEN the user cancels the prompt, THE Extension SHALL abort the open operation

### Requirement 6: Cross-Platform Support

**User Story:** As a developer, I want the extension to work on my operating system, so that I can use Typora regardless of my platform.

#### Acceptance Criteria

1. WHEN running on Windows, THE Extension SHALL locate and launch Typora using Windows-specific paths and commands
2. WHEN running on macOS, THE Extension SHALL locate and launch Typora using macOS-specific paths and commands
3. WHEN running on Linux, THE Extension SHALL locate and launch Typora using Linux-specific paths and commands
4. IF Typora cannot be found in default installation locations, THEN THE Extension SHALL check a user-configurable path setting

### Requirement 7: Configuration Settings

**User Story:** As a developer, I want to configure the extension's behavior, so that I can customize it to match my workflow and system setup.

#### Acceptance Criteria

1. THE Extension SHALL provide a configuration setting for the Typora executable path
2. THE Extension SHALL provide a configuration setting to enable or disable the Editor_Button
3. WHEN a custom Typora path is configured, THE Extension SHALL use that path instead of default locations
4. WHEN the Editor_Button is disabled in settings, THE Extension SHALL hide the button but keep the keyboard shortcut functional
