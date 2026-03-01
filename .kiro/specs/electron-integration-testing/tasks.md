# Implementation Plan: Electron Integration Testing

## Overview

This plan implements electron-based integration testing for the Typora Markdown Editor VS Code extension. The implementation follows Test-Driven Development (TDD) with the red-green-refactor cycle, using Gherkin syntax for all tests via jest-cucumber. Tests run in an isolated VS Code instance using @vscode/test-cli and @vscode/test-electron.

All code MUST be developed using TDD:
1. **Red:** Write a failing test first (Gherkin feature + step definitions)
2. **Green:** Write minimal code to make the test pass
3. **Refactor:** Improve code structure while keeping tests green

## Tasks

- [x] 1. Set up test infrastructure and dependencies
  - [x] 1.1 Add required npm dependencies
    - Add @vscode/test-cli, @vscode/test-electron as dev dependencies
    - Add jest, @types/jest, ts-jest, jest-cucumber, @types/jest-cucumber as dev dependencies
    - Add fast-check for property-based testing
    - Add sinon and @types/sinon for process mocking
    - Update package.json with integration test scripts (compile, test:integration, test:integration:ci)
    - _Requirements: 1.1, 1.2, 1.3, 1.8, 1.9_

  - [x] 1.2 Create test configuration file
    - Create .vscode-test.mjs (ES modules format) with test file patterns pointing to compiled step definitions: out/test/integration/step-definitions/**/*.steps.js
    - Configure VS Code version (stable), workspace folder (./test/integration/fixtures)
    - Configure launch args for extension isolation (--disable-extensions, --disable-gpu)
    - _Requirements: 1.4, 1.5, 1.6, 1.7_

  - [x] 1.3 Set up test directory structure
    - Create test/integration/features/, test/integration/step-definitions/, test/integration/helpers/, and test/integration/fixtures/ directories
    - Add .vscode-test/ and out/ to .gitignore
    - _Requirements: 8.1, 8.3_

  - [x] 1.4 Create test fixture files
    - Create sample.md and empty.md in test/integration/fixtures/
    - Create sample non-markdown file for negative tests
    - _Requirements: 8.1_

- [x] 2. Implement test helper utilities (TDD)
  - [x] 2.1 Write Gherkin feature file for TestWorkspaceManager (RED)
    - Create test/integration/features/testWorkspace.feature
    - Write scenarios for workspace creation, file opening, cleanup, and fixture path resolution
    - _Requirements: 8.1, 8.2, 11.4_

  - [x] 2.2 Write step definitions for TestWorkspaceManager (RED)
    - Create test/integration/step-definitions/testWorkspace.steps.ts
    - Implement Given/When/Then steps for workspace scenarios
    - Run tests to confirm they fail (no implementation yet)
    - _Requirements: 8.1, 8.2, 11.4_

  - [x] 2.3 Create TestWorkspaceManager implementation (GREEN)
    - Implement createWorkspace(), openFile(), cleanup(), and getFixturePath() methods
    - Use VS Code workspace API for file management
    - Run tests to confirm they pass
    - _Requirements: 8.1, 8.2, 11.4_

  - [x] 2.4 Refactor TestWorkspaceManager (REFACTOR)
    - Extract common logic, improve error handling
    - Ensure all tests still pass after refactoring
    - _Requirements: 8.1, 8.2, 11.4_

  - [x] 2.5 Write Gherkin feature file for property test: Workspace Creation Consistency (RED)
    - Create test/integration/features/workspaceCreation.property.feature
    - **Property 1: Workspace Creation Consistency**
    - **Validates: Requirements 8.1**
    - Define scenario for random workspace configurations
    - _Requirements: 8.1_

  - [x] 2.6 Implement property test step definitions for Workspace Creation (GREEN)
    - Create test/integration/step-definitions/workspaceCreation.property.steps.ts
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random workspace configurations
    - Verify workspace is created successfully
    - Run 50+ iterations (integration test standard)
    - _Requirements: 8.1_

  - [x] 2.7 Write Gherkin feature file for TyporaMockManager (RED)
    - Create test/integration/features/typoraMock.feature
    - Write scenarios for mock installation, launch verification, history tracking, reset, and failure simulation
    - _Requirements: 11.1, 11.2_

  - [x] 2.8 Write step definitions for TyporaMockManager (RED)
    - Create test/integration/step-definitions/typoraMock.steps.ts
    - Implement Given/When/Then steps for mock scenarios
    - Run tests to confirm they fail
    - _Requirements: 11.1, 11.2_

  - [x] 2.9 Create TyporaMockManager implementation (GREEN)
    - Implement installMock(), verifyLaunch(), getLaunchHistory(), reset(), and simulateFailure() methods
    - Use sinon to stub child_process.spawn
    - Run tests to confirm they pass
    - _Requirements: 11.1, 11.2_

  - [x] 2.10 Refactor TyporaMockManager (REFACTOR)
    - Extract common mock patterns, improve code organization
    - Ensure all tests still pass after refactoring
    - _Requirements: 11.1, 11.2_

  - [x] 2.11 Write Gherkin feature files for property tests: Mock behavior (RED)
    - Create test/integration/features/mockPreventsLaunch.property.feature
    - Create test/integration/features/mockParameterCapture.property.feature
    - **Property 4: Mock Installation Prevents External Launches**
    - **Property 5: Mock Parameter Capture Accuracy**
    - **Validates: Requirements 11.1, 11.2**
    - _Requirements: 11.1, 11.2_

  - [x] 2.12 Implement property test step definitions for Mock behavior (GREEN)
    - Create test/integration/step-definitions/mockBehavior.property.steps.ts
    - Implement Given/When/Then steps using fast-check
    - Generate random launch parameters
    - Verify mock prevents external launches and captures parameters accurately
    - Run 50+ iterations per property
    - _Requirements: 11.1, 11.2_

  - [x] 2.13 Write Gherkin feature file for TestAssertions (RED)
    - Create test/integration/features/testAssertions.feature
    - Write scenarios for all assertion helpers
    - _Requirements: 2.1, 2.2, 3.1, 4.1, 5.1, 6.1_

  - [x] 2.14 Write step definitions for TestAssertions (RED)
    - Create test/integration/step-definitions/testAssertions.steps.ts
    - Implement Given/When/Then steps for assertion scenarios
    - Run tests to confirm they fail
    - _Requirements: 2.1, 2.2, 3.1, 4.1, 5.1, 6.1_

  - [x] 2.15 Create TestAssertions implementation (GREEN)
    - Implement assertExtensionActivated(), assertCommandRegistered(), assertToolbarButtonVisible(), assertConfigValue(), and assertKeybindingRegistered() methods
    - Provide clear error messages for assertion failures
    - Run tests to confirm they pass
    - _Requirements: 2.1, 2.2, 3.1, 4.1, 5.1, 6.1_

  - [x] 2.16 Refactor TestAssertions (REFACTOR)
    - Extract common assertion patterns, improve error messages
    - Ensure all tests still pass after refactoring
    - _Requirements: 2.1, 2.2, 3.1, 4.1, 5.1, 6.1_

- [x] 3. Implement extension activation tests (TDD)
  - [x] 3.1 Write Gherkin feature file for extension activation (RED)
    - Create test/integration/features/activation.feature
    - Write scenarios for activation on markdown file open, command execution, no activation for non-markdown files, and API surface verification
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [x] 3.2 Write step definitions for extension activation (RED)
    - Create test/integration/step-definitions/activation.steps.ts
    - Implement Given/When/Then steps for activation scenarios
    - Set up test context with workspace manager and mocks
    - Implement beforeEach and afterEach hooks for test isolation
    - Run tests to confirm they fail
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 8.1, 8.2, 8.4_

  - [x] 3.3 Implement functionality to pass activation tests (GREEN)
    - Ensure extension activates on markdown file open
    - Ensure extension activates on command execution
    - Ensure extension does not activate for non-markdown files
    - Ensure extension exports expected API
    - Run tests to confirm they pass
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [x] 3.4 Refactor activation implementation (REFACTOR)
    - Extract common activation logic, improve code organization
    - Ensure all tests still pass after refactoring
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [x] 3.5 Write Gherkin feature file for property test: Test Isolation (RED)
    - Create test/integration/features/testIsolation.property.feature
    - **Property 3: Test Isolation**
    - **Validates: Requirements 8.4**
    - Define scenario for random test sequences
    - _Requirements: 8.4_

  - [x] 3.6 Implement property test step definitions for Test Isolation (GREEN)
    - Create test/integration/step-definitions/testIsolation.property.steps.ts
    - Implement Given/When/Then steps using fast-check
    - Generate random test sequences
    - Verify each test starts with clean state
    - Run 50+ iterations
    - _Requirements: 8.4_

- [x] 4. Implement command registration tests (TDD)
  - [x] 4.1 Write Gherkin feature file for command registration (RED)
    - Create test/integration/features/commands.feature
    - Write scenarios for command registration, execution with active editor, execution without active editor, and execution with unsaved file
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [x] 4.2 Write step definitions for command registration (RED)
    - Create test/integration/step-definitions/commands.steps.ts
    - Implement Given/When/Then steps for command scenarios
    - Set up test context with Typora mock
    - Run tests to confirm they fail
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 11.1, 11.2_

  - [x] 4.3 Implement functionality to pass command tests (GREEN)
    - Ensure openInTypora command is registered after activation
    - Ensure command appears in command palette
    - Ensure command executes correctly with active markdown editor
    - Ensure command handles no active editor scenario
    - Ensure command handles unsaved file scenario
    - Run tests to confirm they pass
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [x] 4.4 Refactor command implementation (REFACTOR)
    - Extract common command logic, improve error handling
    - Ensure all tests still pass after refactoring
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 5. Checkpoint - Ensure all tests pass
  - Compile TypeScript (npm run compile)
  - Run all integration tests (npm run test:integration)
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement toolbar button tests (TDD)
  - [x] 6.1 Write Gherkin feature file for toolbar button (RED)
    - Create test/integration/features/toolbar.feature
    - Write scenarios for button visibility with markdown files, button hidden for non-markdown files, button respects configuration, and button click triggers command
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 6.2 Write step definitions for toolbar button (RED)
    - Create test/integration/step-definitions/toolbar.steps.ts
    - Implement Given/When/Then steps for toolbar scenarios
    - Set up test context with configuration management
    - Run tests to confirm they fail
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 6.1, 6.2_

  - [x] 6.3 Implement functionality to pass toolbar tests (GREEN)
    - Ensure button appears in toolbar for markdown files
    - Ensure button is hidden for non-markdown files
    - Ensure button respects showEditorButton configuration
    - Ensure button click triggers openInTypora command
    - Run tests to confirm they pass
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 6.4 Refactor toolbar implementation (REFACTOR)
    - Extract visibility logic, improve code organization
    - Ensure all tests still pass after refactoring
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 7. Implement keyboard shortcut tests (TDD)
  - [x] 7.1 Write Gherkin feature file for keyboard shortcuts (RED)
    - Create test/integration/features/keybindings.feature
    - Write scenarios for shortcut registration, platform-specific shortcuts, shortcut execution with markdown file, shortcut blocked for non-markdown files, and shortcut appears in VS Code UI
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 7.2 Write step definitions for keyboard shortcuts (RED)
    - Create test/integration/step-definitions/keybindings.steps.ts
    - Implement Given/When/Then steps for keybinding scenarios
    - Set up platform detection for testing correct shortcuts
    - Run tests to confirm they fail
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 7.3 Implement functionality to pass keybinding tests (GREEN)
    - Ensure Ctrl+Shift+T registered on Windows/Linux
    - Ensure Cmd+Shift+T registered on macOS
    - Ensure shortcut executes command with markdown file
    - Ensure shortcut is blocked for non-markdown files
    - Ensure shortcut appears in keyboard shortcuts list
    - Run tests to confirm they pass
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 7.4 Refactor keybinding implementation (REFACTOR)
    - Extract platform-specific logic, improve code organization
    - Ensure all tests still pass after refactoring
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 8. Implement configuration loading tests (TDD)
  - [x] 8.1 Write Gherkin feature file for configuration (RED)
    - Create test/integration/features/configuration.feature
    - Write scenarios for initial configuration loading, configuration change detection, and default path fallback
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [x] 8.2 Write step definitions for configuration (RED)
    - Create test/integration/step-definitions/configuration.steps.ts
    - Implement Given/When/Then steps for configuration scenarios
    - Set up test context with configuration utilities
    - Run tests to confirm they fail
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [x] 8.3 Implement functionality to pass configuration tests (GREEN)
    - Ensure typoraPath and showEditorButton values load correctly on activation
    - Ensure extension detects configuration changes
    - Ensure button visibility updates when showEditorButton changes
    - Ensure platform-specific defaults are used when typoraPath is not set
    - Run tests to confirm they pass
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [x] 8.4 Refactor configuration implementation (REFACTOR)
    - Extract configuration loading logic, improve change detection
    - Ensure all tests still pass after refactoring
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 9. Implement end-to-end workflow tests (TDD)
  - [x] 9.1 Write Gherkin feature file for workflows (RED)
    - Create test/integration/features/workflows.feature
    - Write scenarios for toolbar button workflow, keyboard shortcut workflow, command palette workflow, unsaved file workflow, and multiple files workflow
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

  - [x] 9.2 Write step definitions for workflows (RED)
    - Create test/integration/step-definitions/workflows.steps.ts
    - Implement Given/When/Then steps for workflow scenarios
    - Set up test context with all helpers and mocks
    - Run tests to confirm they fail
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 11.1, 11.2_

  - [x] 9.3 Implement functionality to pass workflow tests (GREEN)
    - Ensure toolbar button workflow executes completely
    - Ensure keyboard shortcut workflow executes completely
    - Ensure command palette workflow executes completely
    - Ensure unsaved file workflow shows save prompt
    - Ensure command operates on active file when multiple files are open
    - Run tests to confirm they pass
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

  - [x] 9.4 Refactor workflow implementation (REFACTOR)
    - Extract common workflow patterns, improve code organization
    - Ensure all tests still pass after refactoring
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

  - [x] 9.5 Write Gherkin feature file for property test: File Operation Isolation (RED)
    - Create test/integration/features/fileOperationIsolation.property.feature
    - **Property 6: File Operation Workspace Isolation**
    - **Validates: Requirements 11.4**
    - Define scenario for random file operations
    - _Requirements: 11.4_

  - [x] 9.6 Implement property test step definitions for File Operation Isolation (GREEN)
    - Create test/integration/step-definitions/fileOperationIsolation.property.steps.ts
    - Implement Given/When/Then steps using fast-check
    - Generate random file operations
    - Verify operations target only test workspace
    - Run 50+ iterations
    - _Requirements: 11.4_

- [x] 10. Checkpoint - Ensure all tests pass
  - Compile TypeScript (npm run compile)
  - Run all integration tests (npm run test:integration)
  - Ensure all tests pass, ask the user if questions arise.

- [x] 11. Add CI/CD integration
  - [x] 11.1 Create CI-specific test script
    - Add test:integration:ci script to package.json: npm run compile && vscode-test --reporter=junit
    - Emphasize compilation requirement throughout
    - Configure increased timeouts and verbose output
    - _Requirements: 10.1, 10.4_

  - [x] 11.2 Add xvfb support for Linux CI
    - Update CI script to use xvfb-run on Linux for headless execution
    - _Requirements: 10.2_

  - [x] 11.3 Configure test result reporting
    - Configure Jest JUnit reporter for CI dashboard integration
    - Ensure non-zero exit code on test failures
    - _Requirements: 9.5, 10.5_

  - [x] 11.4 Add VS Code download caching
    - Configure CI to cache .vscode-test directory
    - _Requirements: 10.3_

- [x] 12. Add debugging configuration
  - [x] 12.1 Create VS Code launch configuration
    - Create/update .vscode/launch.json with "Integration Tests" configuration
    - Set extensionDevelopmentPath to ${workspaceFolder}
    - Set extensionTestsPath to compiled step definitions: ${workspaceFolder}/out/test/integration/step-definitions
    - Add preLaunchTask for TypeScript compilation (npm: compile)
    - Configure outFiles for source map support: ${workspaceFolder}/out/**/*.js
    - _Requirements: 12.1, 12.4_

- [x] 13. Fix activation event warning
  - [x] 13.1 Remove onCommand activation event from package.json
    - Keep only onLanguage:markdown activation event
    - Remove redundant onCommand:typora-markdown-editor.openInTypora activation event
    - _Requirements: 2.1, 2.2_

- [x] 14. Add documentation
  - [x] 14.1 Update README with integration test section
    - Document how to run integration tests locally (npm run test:integration)
    - Document how to debug integration tests (VS Code launch configuration)
    - Explain difference between unit and integration tests
    - Document compilation requirement (npm run compile)
    - _Requirements: 12.1, 12.4, 12.5_

  - [x] 14.2 Add inline documentation to test files
    - Add comments explaining test setup and teardown
    - Document common test patterns and utilities
    - Document Gherkin feature file structure
    - _Requirements: 12.2, 12.3_

- [x] 15. Final checkpoint - Verify complete implementation
  - Compile TypeScript (npm run compile)
  - Run all integration tests locally on all platforms (npm run test:integration)
  - Verify CI pipeline executes tests successfully
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- All code MUST be developed using Test-Driven Development (TDD) with the red-green-refactor cycle
- All tests MUST be written in Gherkin syntax using jest-cucumber for BDD
- Property tests use fast-check for random generation within Gherkin step definitions (50+ iterations for integration tests)
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation throughout implementation
- Property tests validate universal correctness properties from the design document
- Integration tests complement existing Jest unit tests rather than replacing them
- Typora process launching is mocked using sinon to avoid external dependencies during testing
- Tests run in isolated VS Code instance to prevent interference with development environment
- TypeScript MUST be compiled to JavaScript before running integration tests (npm run compile)
- Configuration file uses .vscode-test.mjs (ES modules format) instead of .vscode-test.js
- Test files are organized in features/ and step-definitions/ directories (not suite/)
- All dependencies include Jest, jest-cucumber, fast-check, sinon, and @vscode/test-cli
- Feature files (.feature) provide living documentation that stays synchronized with code
