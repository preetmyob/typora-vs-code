# Design Document: Typora Markdown Editor VS Code Extension

## Overview

This design document specifies the architecture and implementation details for a VS Code extension that enables seamless integration with the Typora markdown editor. The extension provides a simple interface for opening markdown files in Typora through both UI buttons and keyboard shortcuts, with intelligent handling of file states, cross-platform compatibility, and user configuration options.

The extension follows VS Code's extension API patterns and leverages the built-in command system, activation events, and configuration management. The design prioritizes simplicity, reliability, and a native VS Code user experience.

## Architecture

The extension follows a modular architecture with clear separation of concerns:

```mermaid
graph TD
    A[VS Code Extension Host] --> B[Extension Activation]
    B --> C[Command Registration]
    B --> D[UI Registration]
    B --> E[Configuration Manager]
    
    C --> F[Open in Typora Command]
    D --> G[Editor Button Provider]
    
    F --> H[File Validator]
    F --> I[Unsaved Changes Handler]
    F --> J[Typora Launcher]
    
    G --> H
    
    J --> K[Platform Detector]
    J --> L[Process Spawner]
    
    E --> J
    E --> G
    
    K --> M[Windows Handler]
    K --> N[macOS Handler]
    K --> O[Linux Handler]
```

### Core Components

1. **Extension Activation Module**: Manages extension lifecycle and registers all commands and UI elements
2. **Command Handler**: Processes user actions from both button clicks and keyboard shortcuts
3. **File Validator**: Determines if the current file is a valid markdown file
4. **Unsaved Changes Handler**: Manages the workflow for files with unsaved modifications
5. **Typora Launcher**: Orchestrates the platform-specific process of launching Typora
6. **Platform Detector**: Identifies the operating system and selects appropriate launch strategy
7. **Configuration Manager**: Handles user settings and provides configuration values
8. **UI Provider**: Manages the visibility and behavior of the editor button

## Components and Interfaces

### Extension Activation

```typescript
interface ExtensionContext {
  subscriptions: Disposable[];
  extensionPath: string;
  globalState: Memento;
  workspaceState: Memento;
}

function activate(context: ExtensionContext): void;
function deactivate(): void;
```

The activation function registers all commands, UI elements, and event listeners. It uses VS Code's activation events to load only when markdown files are present.

**Activation Events:**
- `onLanguage:markdown` - Activates when a markdown file is opened
- `onCommand:typora-markdown-editor.openInTypora` - Activates when command is invoked

### Command Handler

```typescript
interface CommandHandler {
  executeOpenInTypora(): Promise<void>;
}

class OpenInTyporaCommand implements CommandHandler {
  constructor(
    private fileValidator: FileValidator,
    private unsavedChangesHandler: UnsavedChangesHandler,
    private typoraLauncher: TyporaLauncher
  );
  
  async executeOpenInTypora(): Promise<void>;
}
```

The command handler orchestrates the workflow: validate file → handle unsaved changes → launch Typora.

### File Validator

```typescript
interface FileValidator {
  isMarkdownFile(document: TextDocument): boolean;
  getActiveMarkdownFile(): TextDocument | undefined;
}

class MarkdownFileValidator implements FileValidator {
  isMarkdownFile(document: TextDocument): boolean {
    // Check file extension (.md, .markdown) or language mode
  }
  
  getActiveMarkdownFile(): TextDocument | undefined {
    // Return active editor's document if it's markdown
  }
}
```

### Unsaved Changes Handler

```typescript
enum SaveAction {
  Save,
  Discard,
  Cancel
}

interface UnsavedChangesHandler {
  handleUnsavedChanges(document: TextDocument): Promise<SaveAction>;
}

class UnsavedChangesPrompt implements UnsavedChangesHandler {
  async handleUnsavedChanges(document: TextDocument): Promise<SaveAction> {
    // Show prompt if document.isDirty
    // Return user's choice
  }
}
```

### Typora Launcher

```typescript
interface TyporaLauncher {
  launch(filePath: string): Promise<LaunchResult>;
}

interface LaunchResult {
  success: boolean;
  error?: string;
}

class PlatformAwareTyporaLauncher implements TyporaLauncher {
  constructor(
    private platformDetector: PlatformDetector,
    private configManager: ConfigurationManager
  );
  
  async launch(filePath: string): Promise<LaunchResult>;
}
```

### Platform Detector

```typescript
enum Platform {
  Windows,
  MacOS,
  Linux
}

interface PlatformDetector {
  getCurrentPlatform(): Platform;
  getDefaultTyporaPath(platform: Platform): string[];
}

interface PlatformHandler {
  findTyporaExecutable(customPath?: string): Promise<string | undefined>;
  launchTypora(executablePath: string, filePath: string): Promise<void>;
}
```

**Platform-Specific Launch Commands:**

Based on official Typora documentation (https://support.typora.io/Use-Typora-From-Shell-or-cmd/):

- **Windows**: 
  - Primary: `start <filepath>` (uses default .md file association)
  - Fallback: `typora <filepath>` (if typora.exe is in PATH)
  
- **macOS**: 
  - Primary: `open -a typora <filepath>` (recommended approach)
  - Fallback: `open <filepath>` (if Typora is default .md editor)
  
- **Linux**: 
  - Primary: `typora <filepath>` (assumes typora is in PATH)

The extension uses OS-specific commands rather than hardcoded installation paths, allowing the system to locate Typora through PATH or file associations. Users can configure a custom command via the `typoraPath` setting if needed.

### Configuration Manager

```typescript
interface ExtensionConfiguration {
  typoraPath?: string;
  showEditorButton: boolean;
}

interface ConfigurationManager {
  getConfiguration(): ExtensionConfiguration;
  onConfigurationChanged(callback: () => void): Disposable;
}
```

**Configuration Schema:**
```json
{
  "typora-markdown-editor.typoraPath": {
    "type": "string",
    "description": "Custom path to Typora executable"
  },
  "typora-markdown-editor.showEditorButton": {
    "type": "boolean",
    "default": true,
    "description": "Show the 'Open in Typora' button in the editor toolbar"
  }
}
```

### UI Provider

```typescript
interface EditorButtonProvider {
  updateButtonVisibility(editor: TextEditor | undefined): void;
}

class TyporaEditorButton implements EditorButtonProvider {
  constructor(
    private fileValidator: FileValidator,
    private configManager: ConfigurationManager
  );
  
  updateButtonVisibility(editor: TextEditor | undefined): void {
    // Show button if: markdown file AND showEditorButton setting is true
  }
}
```

The button is registered as a command in `package.json`:
```json
{
  "contributes": {
    "commands": [{
      "command": "typora-markdown-editor.openInTypora",
      "title": "Open in Typora",
      "icon": "$(open-preview)"
    }],
    "menus": {
      "editor/title": [{
        "command": "typora-markdown-editor.openInTypora",
        "when": "resourceLangId == markdown && config.typora-markdown-editor.showEditorButton",
        "group": "navigation"
      }]
    },
    "keybindings": [{
      "command": "typora-markdown-editor.openInTypora",
      "key": "ctrl+shift+t",
      "mac": "cmd+shift+t",
      "when": "resourceLangId == markdown"
    }]
  }
}
```

## Data Models

### File Information

```typescript
interface FileInfo {
  path: string;          // Absolute file path
  isDirty: boolean;      // Has unsaved changes
  languageId: string;    // VS Code language identifier
  extension: string;     // File extension (.md, .markdown)
}
```

### Launch Configuration

```typescript
interface LaunchConfiguration {
  executablePath: string;  // Path to Typora executable
  filePath: string;        // Absolute path to markdown file
  platform: Platform;      // Operating system
}
```

### Error Types

```typescript
enum ErrorType {
  TyporaNotFound = "TYPORA_NOT_FOUND",
  InvalidFile = "INVALID_FILE",
  LaunchFailed = "LAUNCH_FAILED",
  SaveFailed = "SAVE_FAILED"
}

interface ExtensionError {
  type: ErrorType;
  message: string;
  details?: string;
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Launch Command Passes Correct File Path

*For any* markdown file, when the user triggers the open-in-Typora command (via button click or keyboard shortcut), the extension should launch Typora with that file's path as an argument.

**Validates: Requirements 1.1, 1.2**

### Property 2: Absolute Path Conversion

*For any* file path (relative, workspace-relative, or absolute), when launching Typora, the extension should convert and pass the path as an absolute file system path.

**Validates: Requirements 1.4**

### Property 3: Button Visibility for Markdown Files

*For any* markdown file that becomes the active editor, the extension should display the Editor_Button in the toolbar (when the showEditorButton setting is enabled).

**Validates: Requirements 2.1**

### Property 4: Non-Markdown Files Disable Functionality

*For any* non-markdown file, the extension should hide the Editor_Button and display an informative message if the keyboard shortcut is invoked.

**Validates: Requirements 2.2, 3.3, 4.4**

### Property 5: Language Mode Recognition

*For any* file with the markdown language mode set in VS Code (regardless of file extension), the extension should recognize it as a markdown file and enable all functionality.

**Validates: Requirements 4.3**

### Property 6: Unsaved Changes Prompt

*For any* markdown file with unsaved changes (isDirty = true), when the user attempts to open in Typora, the extension should display a prompt asking the user to save, discard, or cancel.

**Validates: Requirements 5.1**

### Property 7: Save Then Launch Workflow

*For any* markdown file with unsaved changes, when the user chooses to save from the prompt, the extension should save the file to disk and then launch Typora with the saved file path.

**Validates: Requirements 5.2**

### Property 8: Discard Then Launch Workflow

*For any* markdown file with unsaved changes, when the user chooses to discard from the prompt, the extension should launch Typora with the last saved version without saving current changes.

**Validates: Requirements 5.3**

### Property 9: Cancel Aborts Launch

*For any* markdown file with unsaved changes, when the user chooses to cancel from the prompt, the extension should abort the operation and not launch Typora.

**Validates: Requirements 5.4**

### Property 10: Custom Path Fallback

*For any* system where Typora is not found in default installation locations, the extension should check the user-configurable typoraPath setting and attempt to use that path.

**Validates: Requirements 6.4**

### Property 11: Custom Path Override

*For any* custom Typora path configured in settings, the extension should use that path instead of searching default installation locations.

**Validates: Requirements 7.3**

### Property 12: Button Setting Independence

*For any* configuration state where showEditorButton is disabled, the extension should hide the Editor_Button but keep the keyboard shortcut command fully functional.

**Validates: Requirements 7.4**

## Error Handling

The extension implements comprehensive error handling for all failure scenarios:

### Typora Not Found Error

**Scenario:** Typora executable cannot be located on the system.

**Handling:**
1. Check all platform-specific default paths
2. Check user-configured custom path (if set)
3. If all checks fail, display error notification: "Typora not found. Please install Typora or configure a custom path in settings."
4. Provide action button to open extension settings

**User Experience:** Clear guidance on how to resolve the issue with direct link to settings.

### Invalid File Type Error

**Scenario:** User attempts to open a non-markdown file in Typora.

**Handling:**
1. Validate file language ID and extension
2. If not markdown, display information message: "This command only works with markdown files."
3. Do not launch Typora

**User Experience:** Immediate feedback explaining why the command didn't execute.

### File Save Error

**Scenario:** User chooses to save changes but the save operation fails.

**Handling:**
1. Attempt to save using VS Code's document.save() API
2. If save fails, display error notification: "Failed to save file. Cannot open in Typora."
3. Abort the launch operation
4. Log error details to extension output channel

**User Experience:** Clear indication that the operation failed due to save issues.

### Launch Process Error

**Scenario:** Typora process fails to start or crashes immediately.

**Handling:**
1. Wrap process spawn in try-catch
2. If spawn fails, display error notification: "Failed to launch Typora. Please check that Typora is installed correctly."
3. Log error details including executable path and error message to output channel
4. Provide action button to open extension settings

**User Experience:** Error message with troubleshooting guidance.

### File Path Error

**Scenario:** Active editor has no file path (untitled document).

**Handling:**
1. Check if document.uri.scheme is 'file'
2. If not a file URI, display information message: "Please save the file before opening in Typora."
3. Do not launch Typora

**User Experience:** Clear instruction to save the untitled document first.

### Configuration Error

**Scenario:** Custom Typora path is configured but points to invalid location.

**Handling:**
1. Validate custom path exists and is executable
2. If invalid, display warning notification: "Configured Typora path is invalid. Checking default locations..."
3. Fall back to default path search
4. If fallback also fails, show Typora not found error

**User Experience:** Graceful degradation with clear feedback.

### Error Logging

All errors are logged to the extension's output channel with:
- Timestamp
- Error type
- Error message
- Stack trace (for unexpected errors)
- Context information (file path, platform, configuration)

Users can access logs via: View → Output → Select "Typora Markdown Editor"

## Testing Strategy

The extension will be tested using a dual approach combining unit tests and property-based tests to ensure comprehensive coverage and correctness.

### Development Methodology: Test-Driven Development (TDD)

All code MUST be developed using the classic **red-green-refactor** approach:

1. **Red:** Write a failing test first that describes the desired behavior
2. **Green:** Write the minimal code necessary to make the test pass
3. **Refactor:** Improve the code structure while keeping tests green

This approach ensures that:
- All code is testable by design
- Requirements are validated before implementation
- Refactoring is safe and confidence-inspiring
- Test coverage is comprehensive from the start

### BDD and Gherkin Syntax

All tests MUST be written using **Behavior-Driven Development (BDD)** principles with **Gherkin syntax** to maximize readability and understanding for all stakeholders (developers, testers, and product owners).

**Gherkin Structure:**
```gherkin
Feature: [Feature name]
  [Feature description]

  Scenario: [Scenario name]
    Given [initial context]
    When [action or event]
    Then [expected outcome]
```

This approach provides:
- Clear, human-readable test specifications
- Living documentation that stays synchronized with code
- Shared understanding between technical and non-technical team members
- Traceability from requirements to tests

### Testing Framework

- **Unit Testing:** Jest with VS Code extension testing utilities
- **BDD Framework:** jest-cucumber or cucumber-js for Gherkin syntax support
- **Property-Based Testing:** fast-check (JavaScript/TypeScript property testing library)
- **Test Configuration:** Minimum 100 iterations per property test
- **Integration Testing:** VS Code Extension Test Runner for end-to-end scenarios

### Unit Testing Approach

Unit tests will focus on specific examples, edge cases, and integration points. All tests MUST be written in Gherkin syntax using the BDD framework.

**Example Unit Test Structure:**

```gherkin
Feature: Markdown File Recognition
  As a user
  I want the extension to recognize markdown files
  So that I can open them in Typora

  Scenario: File with .md extension is recognized
    Given a file with the extension ".md"
    When the file validator checks the file type
    Then the file should be recognized as markdown

  Scenario: File with .markdown extension is recognized
    Given a file with the extension ".markdown"
    When the file validator checks the file type
    Then the file should be recognized as markdown

  Scenario: Non-markdown file is not recognized
    Given a file with the extension ".txt"
    When the file validator checks the file type
    Then the file should not be recognized as markdown
```

**Test Coverage Areas:**

1. **Specific Examples:**
   - File with .md extension is recognized as markdown
   - File with .markdown extension is recognized as markdown
   - Button is registered in editor/title menu
   - Keyboard shortcut command is registered
   - Configuration settings exist with correct schema
   - Windows platform uses correct default paths
   - macOS platform uses correct default paths
   - Linux platform uses correct default paths

2. **Edge Cases:**
   - Typora not installed (error message displayed)
   - Untitled document (prompt to save first)
   - Empty file path
   - Invalid custom Typora path in configuration

3. **Integration Points:**
   - Command registration and execution
   - Configuration change listeners
   - Editor change listeners
   - UI button visibility updates

### Property-Based Testing Approach

Property tests will verify universal behaviors across all inputs. Each test will run a minimum of 100 iterations with randomly generated inputs. Property tests MUST also use Gherkin syntax to describe the property being tested.

**Example Property Test Structure:**

```gherkin
Feature: Launch Command Path Handling
  As a developer
  I want to ensure the extension always passes correct file paths to Typora
  So that any markdown file can be opened reliably

  Scenario: Launch command passes correct file path for any markdown file
    Given any randomly generated markdown file path
    And any trigger method (button click or keyboard shortcut)
    When the user triggers the open-in-Typora command
    Then Typora should be launched with that exact file path as an argument
    And this property should hold for 100+ random test cases
```

**Test Tagging Convention:** Each property test includes a comment referencing the design document property:
```typescript
// Feature: typora-markdown-editor, Property 1: Launch Command Passes Correct File Path
```

**Property Test Coverage:**

1. **Property 1 - Launch Command Passes Correct File Path:**
   - Generate: Random markdown file paths, random trigger methods (button/keyboard)
   - Verify: Typora is called with the correct file path argument

2. **Property 2 - Absolute Path Conversion:**
   - Generate: Random relative paths, workspace-relative paths, absolute paths
   - Verify: All paths are converted to absolute form before passing to Typora

3. **Property 3 - Button Visibility for Markdown Files:**
   - Generate: Random markdown files with various extensions and language modes
   - Verify: Button visibility state is true when file is active

4. **Property 4 - Non-Markdown Files Disable Functionality:**
   - Generate: Random non-markdown files (various extensions and language modes)
   - Verify: Button is hidden and shortcut shows appropriate message

5. **Property 5 - Language Mode Recognition:**
   - Generate: Random files with markdown language mode but non-standard extensions
   - Verify: Files are recognized as markdown and functionality is enabled

6. **Property 6 - Unsaved Changes Prompt:**
   - Generate: Random markdown files with isDirty = true
   - Verify: Prompt is displayed before launching Typora

7. **Property 7 - Save Then Launch Workflow:**
   - Generate: Random dirty markdown files, user choice = save
   - Verify: File is saved and Typora is launched

8. **Property 8 - Discard Then Launch Workflow:**
   - Generate: Random dirty markdown files, user choice = discard
   - Verify: File is not saved and Typora is launched with saved version

9. **Property 9 - Cancel Aborts Launch:**
   - Generate: Random dirty markdown files, user choice = cancel
   - Verify: Typora is not launched

10. **Property 10 - Custom Path Fallback:**
    - Generate: Random custom paths, simulate Typora not in default locations
    - Verify: Custom path is checked when defaults fail

11. **Property 11 - Custom Path Override:**
    - Generate: Random custom paths in configuration
    - Verify: Custom path is used instead of default search

12. **Property 12 - Button Setting Independence:**
    - Generate: Random configuration states with showEditorButton = false
    - Verify: Button is hidden but keyboard shortcut remains functional

### Test Organization

```
test/
├── features/                          # Gherkin feature files
│   ├── fileValidation.feature
│   ├── platformDetection.feature
│   ├── configuration.feature
│   ├── typoraLaunch.feature
│   ├── commandHandling.feature
│   └── unsavedChanges.feature
├── step-definitions/                  # Step implementations
│   ├── fileValidator.steps.ts
│   ├── platformDetector.steps.ts
│   ├── configurationManager.steps.ts
│   ├── typoraLauncher.steps.ts
│   └── commandHandler.steps.ts
├── property/                          # Property-based tests with Gherkin
│   ├── launchCommand.property.feature
│   ├── launchCommand.property.test.ts
│   ├── pathConversion.property.feature
│   ├── pathConversion.property.test.ts
│   ├── fileRecognition.property.feature
│   ├── fileRecognition.property.test.ts
│   ├── unsavedChanges.property.feature
│   ├── unsavedChanges.property.test.ts
│   ├── configuration.property.feature
│   └── configuration.property.test.ts
└── integration/
    ├── extension.feature
    ├── extension.test.ts
    ├── endToEnd.feature
    └── endToEnd.test.ts
```

### TDD Workflow Example

**Step 1 - Red (Write Failing Test):**
```gherkin
Feature: Markdown File Recognition
  Scenario: File with .md extension is recognized
    Given a file with the extension ".md"
    When the file validator checks the file type
    Then the file should be recognized as markdown
```

**Step 2 - Green (Minimal Implementation):**
```typescript
class MarkdownFileValidator {
  isMarkdownFile(document: TextDocument): boolean {
    return document.fileName.endsWith('.md');
  }
}
```

**Step 3 - Refactor (Improve Code):**
```typescript
class MarkdownFileValidator {
  private readonly MARKDOWN_EXTENSIONS = ['.md', '.markdown'];
  
  isMarkdownFile(document: TextDocument): boolean {
    return this.MARKDOWN_EXTENSIONS.some(ext => 
      document.fileName.toLowerCase().endsWith(ext)
    ) || document.languageId === 'markdown';
  }
}
```

### Mock Strategy

- Mock VS Code API using `@types/vscode` test utilities
- Mock child_process.spawn for Typora launch testing
- Mock file system operations for path validation
- Use dependency injection to enable easy mocking of components

### Continuous Integration

- Run all tests on every commit
- Test on Windows, macOS, and Linux in CI pipeline
- Measure code coverage (target: >80%)
- Run property tests with increased iterations (1000+) in nightly builds
