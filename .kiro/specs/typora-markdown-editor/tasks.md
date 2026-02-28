# Implementation Plan: Typora Markdown Editor VS Code Extension

## Overview

This implementation plan breaks down the development of a VS Code extension that enables seamless integration with the Typora markdown editor. The extension will be built using TypeScript and the VS Code Extension API, following a modular architecture with clear separation of concerns.

All code MUST be developed using Test-Driven Development (TDD) with the red-green-refactor approach:
1. **Red:** Write a failing test first (in Gherkin syntax)
2. **Green:** Write minimal code to make the test pass
3. **Refactor:** Improve code structure while keeping tests green

All tests MUST be written using Behavior-Driven Development (BDD) with Gherkin syntax for maximum readability and living documentation. Tasks are organized to build incrementally from core infrastructure through platform-specific handling, UI components, configuration management, and comprehensive testing.

## Tasks

- [ ] 1. Set up project structure and extension scaffolding
  - Initialize VS Code extension project using Yeoman generator or manual setup
  - Configure TypeScript with appropriate compiler options for VS Code extensions
  - Set up package.json with extension metadata, activation events, and dependencies
  - Create directory structure: src/, test/features/, test/step-definitions/, test/property/, test/integration/
  - Configure Jest testing framework with VS Code extension test utilities
  - Install and configure jest-cucumber for BDD with Gherkin syntax support
  - Install and configure fast-check for property-based testing
  - Configure test scripts in package.json for running feature files with step definitions
  - Set up jest.config.js to support .feature files and step definitions
  - Create example feature file and step definition to verify BDD setup works
  - _Requirements: All (foundation for entire extension)_

- [ ] 2. Implement core file validation module
  - [ ] 2.1 Write Gherkin feature file for file validation (RED)
    - Create test/features/fileValidation.feature with scenarios for .md, .markdown, language mode detection
    - Write scenarios for edge cases: untitled documents, non-file URIs
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [ ] 2.2 Write step definitions for file validation (RED)
    - Create test/step-definitions/fileValidator.steps.ts
    - Implement Given/When/Then steps for file validation scenarios
    - Run tests to confirm they fail (no implementation yet)
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [ ] 2.3 Create FileValidator interface and MarkdownFileValidator implementation (GREEN)
    - Implement isMarkdownFile() to check file extensions (.md, .markdown)
    - Implement language mode detection (resourceLangId == markdown)
    - Implement getActiveMarkdownFile() to retrieve active editor's document
    - Handle edge cases: untitled documents, non-file URIs
    - Run tests to confirm they pass
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [ ] 2.4 Refactor file validator implementation (REFACTOR)
    - Improve code structure, extract constants, optimize logic
    - Ensure all tests still pass after refactoring
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [ ]* 2.5 Write Gherkin feature file for property test: Language Mode Recognition
    - Create test/property/fileRecognition.property.feature
    - **Property 5: Language Mode Recognition**
    - **Validates: Requirements 4.3**
    - Define scenario for generating random files with markdown language mode
    - _Requirements: 4.3_

  - [ ]* 2.6 Implement property test step definitions for Language Mode Recognition
    - Create test/step-definitions/fileRecognition.property.steps.ts
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random files with markdown language mode but non-standard extensions
    - Verify files are recognized as markdown
    - Run 100+ iterations
    - _Requirements: 4.3_

- [ ] 3. Implement platform detection and path resolution
  - [ ] 3.1 Write Gherkin feature file for platform detection (RED)
    - Create test/features/platformDetection.feature
    - Write scenarios for Windows, macOS, and Linux platform detection
    - Write scenarios for default path arrays and executable finding
    - _Requirements: 6.1, 6.2, 6.3_

  - [ ] 3.2 Write step definitions for platform detection (RED)
    - Create test/step-definitions/platformDetector.steps.ts
    - Implement Given/When/Then steps for platform detection scenarios
    - Run tests to confirm they fail
    - _Requirements: 6.1, 6.2, 6.3_

  - [ ] 3.3 Create PlatformDetector interface and implementation (GREEN)
    - Implement getCurrentPlatform() using process.platform
    - Define default Typora paths for Windows, macOS, and Linux
    - Create platform-specific path arrays for fallback search
    - Run tests to confirm they pass
    - _Requirements: 6.1, 6.2, 6.3_

  - [ ] 3.4 Implement platform-specific handlers (GREEN)
    - Create WindowsPlatformHandler with Windows-specific paths and launch logic
    - Create MacOSPlatformHandler with macOS-specific paths (.app bundle handling)
    - Create LinuxPlatformHandler with Linux-specific paths
    - Implement findTyporaExecutable() for each platform with file system checks
    - Implement launchTypora() using child_process.spawn for each platform
    - Run tests to confirm they pass
    - _Requirements: 6.1, 6.2, 6.3_

  - [ ] 3.5 Refactor platform detection implementation (REFACTOR)
    - Extract common logic, improve code organization
    - Ensure all tests still pass after refactoring
    - _Requirements: 6.1, 6.2, 6.3_

- [ ] 4. Implement configuration management
  - [ ] 4.1 Write Gherkin feature file for configuration (RED)
    - Create test/features/configuration.feature
    - Write scenarios for reading typoraPath and showEditorButton settings
    - Write scenarios for configuration change listeners
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [ ] 4.2 Write step definitions for configuration (RED)
    - Create test/step-definitions/configurationManager.steps.ts
    - Implement Given/When/Then steps for configuration scenarios
    - Run tests to confirm they fail
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [ ] 4.3 Create ConfigurationManager interface and implementation (GREEN)
    - Implement getConfiguration() to read VS Code workspace settings
    - Define configuration schema in package.json contributions
    - Add typoraPath setting (string, optional)
    - Add showEditorButton setting (boolean, default: true)
    - Implement onConfigurationChanged() listener registration
    - Run tests to confirm they pass
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [ ] 4.4 Refactor configuration manager (REFACTOR)
    - Improve code structure and error handling
    - Ensure all tests still pass after refactoring
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [ ]* 4.5 Write Gherkin feature file for property test: Custom Path Override
    - Create test/property/configuration.property.feature
    - **Property 11: Custom Path Override**
    - **Validates: Requirements 7.3**
    - Define scenario for generating random custom paths
    - _Requirements: 7.3_

  - [ ]* 4.6 Implement property test step definitions for Custom Path Override
    - Create test/step-definitions/configuration.property.steps.ts
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random custom paths in configuration
    - Verify custom path is used instead of default search
    - Run 100+ iterations
    - _Requirements: 7.3_

- [ ] 5. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement Typora launcher with path resolution
  - [ ] 6.1 Write Gherkin feature file for Typora launcher (RED)
    - Create test/features/typoraLaunch.feature
    - Write scenarios for successful launch, path resolution, absolute path conversion
    - Write scenarios for error cases: Typora not found, invalid paths
    - _Requirements: 1.1, 1.2, 1.4, 6.4, 7.3_

  - [ ] 6.2 Write step definitions for Typora launcher (RED)
    - Create test/step-definitions/typoraLauncher.steps.ts
    - Implement Given/When/Then steps for launcher scenarios
    - Mock child_process.spawn for process testing
    - Run tests to confirm they fail
    - _Requirements: 1.1, 1.2, 1.4, 6.4, 7.3_

  - [ ] 6.3 Create TyporaLauncher interface and PlatformAwareTyporaLauncher implementation (GREEN)
    - Implement launch() method that orchestrates platform detection and execution
    - Implement path resolution logic: check custom path first, then default locations
    - Implement absolute path conversion for file paths
    - Handle file system validation (check if executable exists and is accessible)
    - Return LaunchResult with success status and error details
    - Run tests to confirm they pass
    - _Requirements: 1.1, 1.2, 1.4, 6.4, 7.3_

  - [ ] 6.4 Refactor Typora launcher (REFACTOR)
    - Extract path resolution logic, improve error handling
    - Ensure all tests still pass after refactoring
    - _Requirements: 1.1, 1.2, 1.4, 6.4, 7.3_

  - [ ]* 6.5 Write Gherkin feature files for property tests (RED)
    - Create test/property/pathConversion.property.feature for Property 2
    - Create test/property/customPathFallback.property.feature for Property 10
    - Define scenarios for random path generation and verification
    - _Requirements: 1.4, 6.4_

  - [ ]* 6.6 Implement property test step definitions for Absolute Path Conversion
    - Create test/step-definitions/pathConversion.property.steps.ts
    - **Property 2: Absolute Path Conversion**
    - **Validates: Requirements 1.4**
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random relative paths, workspace-relative paths, absolute paths
    - Verify all paths are converted to absolute form before passing to Typora
    - Run 100+ iterations
    - _Requirements: 1.4_

  - [ ]* 6.7 Implement property test step definitions for Custom Path Fallback
    - Create test/step-definitions/customPathFallback.property.steps.ts
    - **Property 10: Custom Path Fallback**
    - **Validates: Requirements 6.4**
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random custom paths, simulate Typora not in default locations
    - Verify custom path is checked when defaults fail
    - Run 100+ iterations
    - _Requirements: 6.4_

- [ ] 7. Implement unsaved changes handling
  - [ ] 7.1 Write Gherkin feature file for unsaved changes (RED)
    - Create test/features/unsavedChanges.feature
    - Write scenarios for prompt display, save action, discard action, cancel action
    - Write scenarios for save failure handling
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ] 7.2 Write step definitions for unsaved changes (RED)
    - Create test/step-definitions/unsavedChanges.steps.ts
    - Implement Given/When/Then steps for unsaved changes scenarios
    - Run tests to confirm they fail
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ] 7.3 Create UnsavedChangesHandler interface and UnsavedChangesPrompt implementation (GREEN)
    - Implement handleUnsavedChanges() to check document.isDirty
    - Display VS Code quick pick prompt with Save, Discard, Cancel options
    - Return SaveAction enum based on user choice
    - Implement save workflow using document.save() API
    - Handle save failures with appropriate error messages
    - Run tests to confirm they pass
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ] 7.4 Refactor unsaved changes handler (REFACTOR)
    - Extract prompt logic, improve error handling
    - Ensure all tests still pass after refactoring
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 7.5 Write Gherkin feature files for property tests (RED)
    - Create test/property/unsavedChanges.property.feature
    - Define scenarios for Properties 6, 7, 8, 9 (prompt, save, discard, cancel workflows)
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 7.6 Implement property test step definitions for Unsaved Changes Prompt
    - Create test/step-definitions/unsavedChanges.property.steps.ts
    - **Property 6: Unsaved Changes Prompt**
    - **Validates: Requirements 5.1**
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random markdown files with isDirty = true
    - Verify prompt is displayed before launching Typora
    - Run 100+ iterations
    - _Requirements: 5.1_

  - [ ]* 7.7 Implement property test step definitions for Save Then Launch Workflow
    - Add to test/step-definitions/unsavedChanges.property.steps.ts
    - **Property 7: Save Then Launch Workflow**
    - **Validates: Requirements 5.2**
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random dirty markdown files, user choice = save
    - Verify file is saved and Typora is launched
    - Run 100+ iterations
    - _Requirements: 5.2_

  - [ ]* 7.8 Implement property test step definitions for Discard Then Launch Workflow
    - Add to test/step-definitions/unsavedChanges.property.steps.ts
    - **Property 8: Discard Then Launch Workflow**
    - **Validates: Requirements 5.3**
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random dirty markdown files, user choice = discard
    - Verify file is not saved and Typora is launched with saved version
    - Run 100+ iterations
    - _Requirements: 5.3_

  - [ ]* 7.9 Implement property test step definitions for Cancel Aborts Launch
    - Add to test/step-definitions/unsavedChanges.property.steps.ts
    - **Property 9: Cancel Aborts Launch**
    - **Validates: Requirements 5.4**
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random dirty markdown files, user choice = cancel
    - Verify Typora is not launched
    - Run 100+ iterations
    - _Requirements: 5.4_

- [ ] 8. Implement command handler and orchestration
  - [ ] 8.1 Write Gherkin feature file for command handler (RED)
    - Create test/features/commandHandling.feature
    - Write scenarios for successful execution, error handling, workflow integration
    - Write scenarios for error logging
    - _Requirements: 1.1, 1.2, 1.3_

  - [ ] 8.2 Write step definitions for command handler (RED)
    - Create test/step-definitions/commandHandler.steps.ts
    - Implement Given/When/Then steps for command handler scenarios
    - Run tests to confirm they fail
    - _Requirements: 1.1, 1.2, 1.3_

  - [ ] 8.3 Create CommandHandler interface and OpenInTyporaCommand implementation (GREEN)
    - Implement executeOpenInTypora() method
    - Orchestrate workflow: validate file → handle unsaved changes → launch Typora
    - Inject dependencies: FileValidator, UnsavedChangesHandler, TyporaLauncher
    - Handle all error scenarios with appropriate user notifications
    - Implement error logging to extension output channel
    - Run tests to confirm they pass
    - _Requirements: 1.1, 1.2, 1.3_

  - [ ] 8.4 Refactor command handler (REFACTOR)
    - Extract workflow orchestration logic, improve error handling
    - Ensure all tests still pass after refactoring
    - _Requirements: 1.1, 1.2, 1.3_

  - [ ]* 8.5 Write Gherkin feature file for property test: Launch Command
    - Create test/property/launchCommand.property.feature
    - **Property 1: Launch Command Passes Correct File Path**
    - **Validates: Requirements 1.1, 1.2**
    - Define scenario for random markdown files and trigger methods
    - _Requirements: 1.1, 1.2_

  - [ ]* 8.6 Implement property test step definitions for Launch Command
    - Create test/step-definitions/launchCommand.property.steps.ts
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random markdown file paths, random trigger methods
    - Verify Typora is called with the correct file path argument
    - Run 100+ iterations
    - _Requirements: 1.1, 1.2_

- [ ] 9. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 10. Implement UI components and button provider
  - [ ] 10.1 Write Gherkin feature file for UI components (RED)
    - Create test/features/uiComponents.feature
    - Write scenarios for button visibility with markdown files, non-markdown files
    - Write scenarios for configuration setting interaction
    - Write scenarios for editor change listener
    - _Requirements: 2.1, 2.2, 2.4, 7.4_

  - [ ] 10.2 Write step definitions for UI components (RED)
    - Create test/step-definitions/uiComponents.steps.ts
    - Implement Given/When/Then steps for UI scenarios
    - Run tests to confirm they fail
    - _Requirements: 2.1, 2.2, 2.4, 7.4_

  - [ ] 10.3 Create EditorButtonProvider interface and TyporaEditorButton implementation (GREEN)
    - Implement updateButtonVisibility() method
    - Check if active editor contains markdown file using FileValidator
    - Check showEditorButton configuration setting
    - Update button visibility based on both conditions
    - Register editor change listener to update visibility dynamically
    - Run tests to confirm they pass
    - _Requirements: 2.1, 2.2, 2.4, 7.4_

  - [ ] 10.4 Configure button in package.json contributions (GREEN)
    - Add command definition with title "Open in Typora" and icon
    - Add editor/title menu contribution with markdown language context
    - Add "when" clause: resourceLangId == markdown && config.typora-markdown-editor.showEditorButton
    - Position button in navigation group
    - _Requirements: 2.1, 2.3, 2.4_

  - [ ] 10.5 Refactor UI components (REFACTOR)
    - Extract visibility logic, improve code organization
    - Ensure all tests still pass after refactoring
    - _Requirements: 2.1, 2.2, 2.4, 7.4_

  - [ ]* 10.6 Write Gherkin feature files for property tests (RED)
    - Create test/property/buttonVisibility.property.feature
    - Define scenarios for Properties 3, 4, 12 (button visibility, non-markdown files, setting independence)
    - _Requirements: 2.1, 2.2, 7.4_

  - [ ]* 10.7 Implement property test step definitions for Button Visibility
    - Create test/step-definitions/buttonVisibility.property.steps.ts
    - **Property 3: Button Visibility for Markdown Files**
    - **Validates: Requirements 2.1**
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random markdown files with various extensions and language modes
    - Verify button visibility state is true when file is active
    - Run 100+ iterations
    - _Requirements: 2.1_

  - [ ]* 10.8 Implement property test step definitions for Non-Markdown Files
    - Add to test/step-definitions/buttonVisibility.property.steps.ts
    - **Property 4: Non-Markdown Files Disable Functionality**
    - **Validates: Requirements 2.2, 3.3, 4.4**
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random non-markdown files
    - Verify button is hidden and shortcut shows appropriate message
    - Run 100+ iterations
    - _Requirements: 2.2, 3.3, 4.4_

  - [ ]* 10.9 Implement property test step definitions for Button Setting Independence
    - Add to test/step-definitions/buttonVisibility.property.steps.ts
    - **Property 12: Button Setting Independence**
    - **Validates: Requirements 7.4**
    - Implement Given/When/Then steps using fast-check for random generation
    - Generate random configuration states with showEditorButton = false
    - Verify button is hidden but keyboard shortcut remains functional
    - Run 100+ iterations
    - _Requirements: 7.4_

- [ ] 11. Implement keyboard shortcut and command registration
  - [ ] 11.1 Write Gherkin feature file for keyboard shortcut (RED)
    - Create test/features/keyboardShortcut.feature
    - Write scenarios for shortcut registration, triggering on markdown files
    - Write scenarios for non-markdown file behavior, customization capability
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [ ] 11.2 Write step definitions for keyboard shortcut (RED)
    - Create test/step-definitions/keyboardShortcut.steps.ts
    - Implement Given/When/Then steps for shortcut scenarios
    - Run tests to confirm they fail
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [ ] 11.3 Configure keyboard shortcut in package.json contributions (GREEN)
    - Add keybinding for typora-markdown-editor.openInTypora command
    - Set default key: Ctrl+Shift+T (Windows/Linux), Cmd+Shift+T (macOS)
    - Add "when" clause: resourceLangId == markdown
    - Ensure shortcut is customizable through VS Code keybinding settings
    - Run tests to confirm they pass
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [ ] 12. Implement comprehensive error handling
  - [ ] 12.1 Write Gherkin feature file for error handling (RED)
    - Create test/features/errorHandling.feature
    - Write scenarios for each error type: TyporaNotFound, InvalidFile, LaunchFailed, SaveFailed
    - Write scenarios for error notifications, logging, action buttons
    - _Requirements: 1.3, 3.3_

  - [ ] 12.2 Write step definitions for error handling (RED)
    - Create test/step-definitions/errorHandling.steps.ts
    - Implement Given/When/Then steps for error scenarios
    - Run tests to confirm they fail
    - _Requirements: 1.3, 3.3_

  - [ ] 12.3 Create error types and ExtensionError interface (GREEN)
    - Define ErrorType enum: TyporaNotFound, InvalidFile, LaunchFailed, SaveFailed
    - Create ExtensionError interface with type, message, and details
    - Run tests to confirm they pass
    - _Requirements: 1.3, 3.3_

  - [ ] 12.4 Implement error notification system (GREEN)
    - Create error notification helper for Typora not found error
    - Create error notification helper for invalid file type error
    - Create error notification helper for file save error
    - Create error notification helper for launch process error
    - Create error notification helper for file path error (untitled documents)
    - Create error notification helper for configuration error
    - Add action buttons to open settings where appropriate
    - Run tests to confirm they pass
    - _Requirements: 1.3, 3.3_

  - [ ] 12.5 Implement extension output channel for logging (GREEN)
    - Create output channel named "Typora Markdown Editor"
    - Implement logging helper with timestamp, error type, message, stack trace
    - Log all errors with context information (file path, platform, configuration)
    - Run tests to confirm they pass
    - _Requirements: 1.3_

  - [ ] 12.6 Refactor error handling (REFACTOR)
    - Extract common error handling patterns, improve code organization
    - Ensure all tests still pass after refactoring
    - _Requirements: 1.3, 3.3_

- [ ] 13. Implement extension activation and lifecycle management
  - [ ] 13.1 Write Gherkin feature file for extension activation (RED)
    - Create test/features/extensionActivation.feature
    - Write scenarios for activation on markdown file open, command invocation
    - Write scenarios for command registration, UI registration, configuration loading
    - Write scenarios for deactivation and cleanup
    - _Requirements: All (extension entry point)_

  - [ ] 13.2 Write step definitions for extension activation (RED)
    - Create test/step-definitions/extensionActivation.steps.ts
    - Implement Given/When/Then steps for activation scenarios
    - Run tests to confirm they fail
    - _Requirements: All_

  - [ ] 13.3 Create activate() function (GREEN)
    - Register typora-markdown-editor.openInTypora command
    - Instantiate all components with dependency injection
    - Register editor change listeners for button visibility
    - Register configuration change listeners
    - Add all disposables to context.subscriptions
    - Configure activation events in package.json: onLanguage:markdown, onCommand
    - Run tests to confirm they pass
    - _Requirements: All (extension entry point)_

  - [ ] 13.4 Create deactivate() function (GREEN)
    - Clean up resources if needed
    - Dispose of any active listeners
    - Run tests to confirm they pass
    - _Requirements: All (extension cleanup)_

  - [ ] 13.5 Refactor extension activation (REFACTOR)
    - Extract component initialization logic, improve dependency injection
    - Ensure all tests still pass after refactoring
    - _Requirements: All_

- [ ] 14. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 15. Create extension documentation and packaging
  - [ ] 15.1 Create README.md with usage instructions
    - Document installation steps
    - Document features and functionality
    - Document configuration settings
    - Document keyboard shortcuts
    - Add screenshots or GIFs demonstrating usage
    - Document platform-specific considerations
    - _Requirements: All (user documentation)_

  - [ ] 15.2 Create CHANGELOG.md
    - Document initial release features
    - _Requirements: All_

  - [ ] 15.3 Configure extension packaging
    - Set up .vscodeignore to exclude unnecessary files
    - Configure package.json with proper metadata, publisher, repository
    - Add extension icon and banner color
    - Set up vsce (Visual Studio Code Extension) packaging tool
    - _Requirements: All_

- [ ] 16. Final integration testing and validation
  - [ ] 16.1 Run end-to-end integration tests
    - Test complete workflow on Windows platform
    - Test complete workflow on macOS platform
    - Test complete workflow on Linux platform
    - Test with Typora installed and not installed
    - Test with custom Typora path configuration
    - Test with various markdown file types and extensions
    - Test unsaved changes workflow
    - Test keyboard shortcut and button click triggers
    - _Requirements: All_

  - [ ] 16.2 Manual testing checklist
    - Verify button appears on markdown files
    - Verify button hidden on non-markdown files
    - Verify keyboard shortcut works
    - Verify unsaved changes prompt appears
    - Verify Typora launches with correct file
    - Verify error messages for missing Typora
    - Verify configuration settings work
    - Test on all supported platforms
    - _Requirements: All_

- [ ] 17. Final checkpoint - Ensure all tests pass and extension is ready for release
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- All code MUST be developed using Test-Driven Development (TDD) with the red-green-refactor cycle
- All tests MUST be written in Gherkin syntax using jest-cucumber for BDD
- Property tests use fast-check for random generation within Gherkin step definitions
- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation throughout development
- Property tests validate universal correctness properties across all inputs
- Unit tests validate specific examples, edge cases, and integration points
- The extension uses TypeScript and VS Code Extension API
- Testing framework: Jest + jest-cucumber + fast-check
- All platform-specific code is abstracted behind interfaces for testability
- Configuration management follows VS Code's standard settings patterns
- Error handling provides clear user feedback with actionable guidance
- Feature files (.feature) provide living documentation that stays synchronized with code
