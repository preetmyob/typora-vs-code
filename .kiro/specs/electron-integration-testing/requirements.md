# Requirements Document

## Introduction

This document specifies the requirements for implementing electron-based integration testing for the Typora Markdown Editor VS Code extension. The extension currently has Jest-based unit tests with jest-cucumber and fast-check for property-based testing. This feature adds integration tests that run in an actual VS Code environment using @vscode/test-cli and @vscode/test-electron to verify extension behavior with the real VS Code API.

## Glossary

- **Extension**: The Typora Markdown Editor VS Code extension
- **Integration_Test_Suite**: Collection of tests that run in an actual VS Code environment
- **Test_Runner**: The @vscode/test-cli tool that executes integration tests
- **Extension_Host**: The isolated VS Code instance where tests execute
- **Test_Configuration**: The .vscode-test.mjs configuration file
- **Test_Workspace**: A temporary workspace folder used during test execution
- **Activation_Event**: VS Code events that trigger extension loading
- **Command_Registry**: VS Code's command registration system
- **Editor_Toolbar**: The button bar displayed in the VS Code editor
- **Configuration_Manager**: Component that loads extension settings
- **Keyboard_Shortcut**: Key binding that triggers extension commands

## Requirements

### Requirement 1: Test Infrastructure Setup

**User Story:** As a developer, I want to set up the electron-based testing infrastructure, so that I can run integration tests in an isolated VS Code environment

#### Acceptance Criteria

1. THE Extension SHALL include @vscode/test-cli as a development dependency
2. THE Extension SHALL include @vscode/test-electron as a development dependency
3. THE Extension SHALL include @types/jest as a development dependency for test type definitions
4. THE Test_Configuration SHALL specify the test file location pattern
5. THE Test_Configuration SHALL specify the VS Code version to use for testing
6. THE Test_Configuration SHALL specify the test workspace folder location
7. THE Test_Configuration SHALL specify the extension development path and launch arguments
8. THE Extension SHALL provide an npm script to execute integration tests
9. THE Extension SHALL provide an npm script to execute integration tests with debugging enabled
10. THE Test_Runner SHALL download an isolated VS Code instance to .vscode-test directory
11. WHEN integration tests execute, THE Test_Runner SHALL use the isolated VS Code instance without affecting the developer's main installation

### Requirement 2: Extension Activation Testing

**User Story:** As a developer, I want to verify extension activation behavior, so that I can ensure the extension loads correctly in VS Code

#### Acceptance Criteria

1. WHEN a markdown file is opened, THE Integration_Test_Suite SHALL verify the Extension activates
2. WHEN the openInTypora command is executed, THE Integration_Test_Suite SHALL verify the Extension activates
3. WHEN the Extension activates, THE Integration_Test_Suite SHALL verify the activation completes without errors
4. WHEN a non-markdown file is opened, THE Integration_Test_Suite SHALL verify the Extension does not activate
5. THE Integration_Test_Suite SHALL verify the Extension exports the expected API surface

### Requirement 3: Command Registration Testing

**User Story:** As a developer, I want to verify command registration, so that I can ensure commands are available to users

#### Acceptance Criteria

1. WHEN the Extension activates, THE Integration_Test_Suite SHALL verify the typora-markdown-editor.openInTypora command is registered
2. WHEN the openInTypora command is executed with a markdown file, THE Integration_Test_Suite SHALL verify the command executes without throwing errors
3. WHEN the openInTypora command is executed without an active editor, THE Integration_Test_Suite SHALL verify appropriate error handling occurs
4. WHEN the openInTypora command is executed with an unsaved file, THE Integration_Test_Suite SHALL verify the unsaved changes handler is invoked
5. THE Integration_Test_Suite SHALL verify the command is available in the VS Code command palette

### Requirement 4: Editor Toolbar Button Testing

**User Story:** As a developer, I want to verify toolbar button visibility, so that I can ensure users see the button when appropriate

#### Acceptance Criteria

1. WHEN a markdown file is opened, THE Integration_Test_Suite SHALL verify the Open in Typora button appears in the editor toolbar
2. WHEN a non-markdown file is opened, THE Integration_Test_Suite SHALL verify the Open in Typora button does not appear
3. WHEN the showEditorButton configuration is set to false, THE Integration_Test_Suite SHALL verify the button does not appear even for markdown files
4. WHEN the showEditorButton configuration is set to true, THE Integration_Test_Suite SHALL verify the button appears for markdown files
5. WHEN the toolbar button is clicked, THE Integration_Test_Suite SHALL verify the openInTypora command is executed

### Requirement 5: Keyboard Shortcut Testing

**User Story:** As a developer, I want to verify keyboard shortcuts work correctly, so that I can ensure users can trigger commands via keyboard

#### Acceptance Criteria

1. WHEN a markdown file is active, THE Integration_Test_Suite SHALL verify the Ctrl+Shift+T shortcut is registered on Windows and Linux
2. WHEN a markdown file is active, THE Integration_Test_Suite SHALL verify the Cmd+Shift+T shortcut is registered on macOS
3. WHEN the keyboard shortcut is triggered with a markdown file active, THE Integration_Test_Suite SHALL verify the openInTypora command executes
4. WHEN the keyboard shortcut is triggered with a non-markdown file active, THE Integration_Test_Suite SHALL verify the command does not execute
5. THE Integration_Test_Suite SHALL verify the keyboard shortcut appears in the VS Code keyboard shortcuts list

### Requirement 6: Configuration Loading Testing

**User Story:** As a developer, I want to verify configuration loading, so that I can ensure user settings are respected

#### Acceptance Criteria

1. WHEN the Extension activates, THE Integration_Test_Suite SHALL verify the typoraPath configuration value is loaded correctly
2. WHEN the Extension activates, THE Integration_Test_Suite SHALL verify the showEditorButton configuration value is loaded correctly
3. WHEN the typoraPath configuration is changed, THE Integration_Test_Suite SHALL verify the Configuration_Manager detects the change
4. WHEN the showEditorButton configuration is changed, THE Integration_Test_Suite SHALL verify the button visibility updates accordingly
5. WHEN no custom typoraPath is configured, THE Integration_Test_Suite SHALL verify the Extension uses platform-specific default paths

### Requirement 7: Full Workflow Integration Testing

**User Story:** As a developer, I want to test complete user workflows, so that I can ensure end-to-end functionality works correctly

#### Acceptance Criteria

1. WHEN a user opens a markdown file and clicks the toolbar button, THE Integration_Test_Suite SHALL verify the complete workflow executes without errors
2. WHEN a user opens a markdown file and uses the keyboard shortcut, THE Integration_Test_Suite SHALL verify the complete workflow executes without errors
3. WHEN a user opens a markdown file and uses the command palette, THE Integration_Test_Suite SHALL verify the complete workflow executes without errors
4. WHEN a user has an unsaved markdown file and triggers the command, THE Integration_Test_Suite SHALL verify the save prompt appears
5. WHEN a user has multiple markdown files open, THE Integration_Test_Suite SHALL verify the command operates on the active file

### Requirement 8: Test Isolation and Cleanup

**User Story:** As a developer, I want tests to run in isolation, so that I can ensure reliable and repeatable test results

#### Acceptance Criteria

1. WHEN integration tests execute, THE Test_Runner SHALL create a temporary test workspace
2. WHEN integration tests complete, THE Test_Runner SHALL clean up temporary test files
3. WHEN integration tests execute, THE Extension_Host SHALL use separate storage from the developer's main VS Code installation
4. WHEN multiple test suites execute, THE Test_Runner SHALL ensure each suite runs in isolation
5. WHEN a test fails, THE Test_Runner SHALL not affect subsequent test execution

### Requirement 9: Test Execution and Reporting

**User Story:** As a developer, I want clear test execution and reporting, so that I can quickly identify and fix issues

#### Acceptance Criteria

1. WHEN integration tests execute, THE Test_Runner SHALL display test progress in the console
2. WHEN a test passes, THE Test_Runner SHALL report the test name and execution time
3. WHEN a test fails, THE Test_Runner SHALL report the test name, failure reason, and stack trace
4. WHEN all tests complete, THE Test_Runner SHALL report the total number of passed and failed tests
5. WHEN integration tests execute in CI, THE Test_Runner SHALL exit with a non-zero code if any test fails

### Requirement 10: CI/CD Integration

**User Story:** As a developer, I want integration tests to run in CI/CD pipelines, so that I can catch issues before deployment

#### Acceptance Criteria

1. THE Extension SHALL provide an npm script for running integration tests in CI environments
2. WHEN integration tests run on Linux in CI, THE Test_Runner SHALL use xvfb for headless execution
3. WHEN integration tests run in CI, THE Test_Runner SHALL download the VS Code instance automatically
4. WHEN integration tests run in CI, THE Test_Runner SHALL complete within a reasonable timeout period
5. WHEN integration tests fail in CI, THE Test_Runner SHALL provide sufficient diagnostic information for debugging

### Requirement 11: Mock External Dependencies

**User Story:** As a developer, I want to mock external dependencies in integration tests, so that I can test extension behavior without launching Typora

#### Acceptance Criteria

1. WHEN integration tests execute, THE Integration_Test_Suite SHALL mock the Typora process launch
2. WHEN the openInTypora command is executed in tests, THE Integration_Test_Suite SHALL verify the correct launch parameters without actually launching Typora
3. WHEN platform detection occurs in tests, THE Integration_Test_Suite SHALL verify the correct platform-specific behavior
4. WHEN file system operations occur in tests, THE Integration_Test_Suite SHALL use the test workspace
5. WHEN error conditions are simulated, THE Integration_Test_Suite SHALL verify appropriate error handling without side effects

### Requirement 12: Test Documentation and Examples

**User Story:** As a developer, I want clear documentation and examples, so that I can understand and maintain the integration tests

#### Acceptance Criteria

1. THE Extension SHALL include a README section explaining how to run integration tests
2. THE Extension SHALL include example integration test files demonstrating common test patterns
3. THE Extension SHALL include inline comments explaining test setup and teardown procedures
4. THE Extension SHALL document the difference between unit tests and integration tests
5. THE Extension SHALL document how to debug integration tests in VS Code
