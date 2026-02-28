Feature: Keyboard Shortcut for Opening Files in Typora
  As a developer
  I want to use a keyboard shortcut to open markdown files in Typora
  So that I can maintain my keyboard-focused workflow

  Background:
    Given the Typora extension is activated
    And the keyboard shortcut command is registered

  # Requirement 3.1: Keyboard shortcut command registration
  Scenario: Register keyboard shortcut command on activation
    Given the Typora extension is being activated
    When the extension registers commands
    Then the "typora-markdown-editor.openInTypora" command should be registered
    And the command should be available for keyboard shortcut binding

  # Requirement 3.1: Default keyboard shortcut binding
  Scenario: Default keyboard shortcut is configured in package.json
    Given the extension package.json is configured
    Then a keybinding for "typora-markdown-editor.openInTypora" should exist
    And the default key should be "ctrl+shift+t" on Windows and Linux
    And the default key should be "cmd+shift+t" on macOS
    And the keybinding should have a "when" clause for markdown files

  # Requirement 3.2: Keyboard shortcut triggers same behavior as button
  Scenario: Keyboard shortcut opens markdown file in Typora
    Given a markdown file "document.md" is open in the editor
    And the file has no unsaved changes
    When the user invokes the keyboard shortcut "ctrl+shift+t"
    Then the "typora-markdown-editor.openInTypora" command should be executed
    And Typora should be launched with the file path
    And the behavior should be identical to clicking the editor button

  # Requirement 3.2: Keyboard shortcut with .markdown extension
  Scenario: Keyboard shortcut works with .markdown extension files
    Given a markdown file "readme.markdown" is open in the editor
    And the file has no unsaved changes
    When the user invokes the keyboard shortcut
    Then Typora should be launched with the file path

  # Requirement 3.2: Keyboard shortcut with markdown language mode
  Scenario: Keyboard shortcut works with markdown language mode
    Given a file "notes.txt" with markdown language mode is open in the editor
    And the file has no unsaved changes
    When the user invokes the keyboard shortcut
    Then Typora should be launched with the file path

  # Requirement 3.3: Non-markdown file behavior
  Scenario: Keyboard shortcut on non-markdown file shows informative message
    Given a non-markdown file "script.js" is open in the editor
    When the user invokes the keyboard shortcut
    Then an information message should be displayed
    And the message should indicate "This command only works with markdown files"
    And Typora should not be launched

  # Requirement 3.3: Non-markdown file behavior with text file
  Scenario: Keyboard shortcut on text file shows informative message
    Given a text file "data.txt" is open in the editor
    When the user invokes the keyboard shortcut
    Then an information message should be displayed
    And the message should indicate the command only works with markdown files
    And Typora should not be launched

  # Requirement 3.3: No active editor
  Scenario: Keyboard shortcut with no active editor shows informative message
    Given no file is open in the editor
    When the user invokes the keyboard shortcut
    Then an information message should be displayed
    And the message should indicate no markdown file is active
    And Typora should not be launched

  # Requirement 3.4: Keyboard shortcut customization
  Scenario: User can customize keyboard shortcut through VS Code settings
    Given the extension is installed
    When the user opens VS Code keybinding settings
    Then the "typora-markdown-editor.openInTypora" command should be listed
    And the user should be able to change the key combination
    And the custom keybinding should work after being set

  # Requirement 3.4: Custom keybinding overrides default
  Scenario: Custom keybinding overrides default shortcut
    Given the user has set a custom keybinding "ctrl+alt+t" for the command
    When the user invokes the custom keybinding
    Then the "typora-markdown-editor.openInTypora" command should be executed
    And Typora should be launched with the markdown file

  # Requirement 3.4: Multiple keybindings can be configured
  Scenario: User can configure multiple keybindings for the same command
    Given the user has configured multiple keybindings for the command
    When the user invokes any of the configured keybindings
    Then the "typora-markdown-editor.openInTypora" command should be executed

  # Keyboard shortcut with unsaved changes
  Scenario: Keyboard shortcut triggers unsaved changes prompt
    Given a markdown file "test.md" is open in the editor
    And the file has unsaved changes
    When the user invokes the keyboard shortcut
    Then the unsaved changes prompt should be displayed
    And the user should be able to choose save, discard, or cancel
    And the workflow should proceed based on the user's choice

  # Keyboard shortcut with save action
  Scenario: Keyboard shortcut saves file and launches Typora
    Given a markdown file "notes.md" is open in the editor
    And the file has unsaved changes
    When the user invokes the keyboard shortcut
    And the user chooses to save changes
    Then the file should be saved
    And Typora should be launched with the saved file path

  # Keyboard shortcut with discard action
  Scenario: Keyboard shortcut discards changes and launches Typora
    Given a markdown file "draft.md" is open in the editor
    And the file has unsaved changes
    When the user invokes the keyboard shortcut
    And the user chooses to discard changes
    Then the file should not be saved
    And Typora should be launched with the last saved version

  # Keyboard shortcut with cancel action
  Scenario: Keyboard shortcut cancels operation when user cancels prompt
    Given a markdown file "work.md" is open in the editor
    And the file has unsaved changes
    When the user invokes the keyboard shortcut
    And the user chooses to cancel
    Then the file should not be saved
    And Typora should not be launched
    And the operation should be aborted

  # Keyboard shortcut error handling - Typora not found
  Scenario: Keyboard shortcut shows error when Typora is not installed
    Given a markdown file "readme.md" is open in the editor
    And Typora is not installed on the system
    When the user invokes the keyboard shortcut
    Then an error notification should be displayed
    And the error should indicate Typora is not found
    And the error should provide guidance on installing Typora

  # Keyboard shortcut error handling - launch failure
  Scenario: Keyboard shortcut handles launch failure gracefully
    Given a markdown file "guide.md" is open in the editor
    And Typora fails to launch
    When the user invokes the keyboard shortcut
    Then an error notification should be displayed
    And the error should indicate the launch failed
    And the error should be logged to the output channel

  # Keyboard shortcut with untitled document
  Scenario: Keyboard shortcut prompts to save untitled document
    Given an untitled document with markdown language mode is open
    When the user invokes the keyboard shortcut
    Then an information message should be displayed
    And the message should prompt the user to save the file first
    And Typora should not be launched

  # Keyboard shortcut context - only active for markdown files
  Scenario: Keyboard shortcut is contextually active for markdown files
    Given the keybinding has a "when" clause "resourceLangId == markdown"
    And a markdown file is open in the editor
    When the keyboard shortcut is evaluated
    Then the shortcut should be active and available
    And the command should execute when invoked

  # Keyboard shortcut context - inactive for non-markdown files
  Scenario: Keyboard shortcut is contextually inactive for non-markdown files
    Given the keybinding has a "when" clause "resourceLangId == markdown"
    And a non-markdown file is open in the editor
    When the keyboard shortcut is evaluated
    Then the shortcut should be inactive
    And the default VS Code behavior for the key combination should apply

  # Keyboard shortcut works regardless of button visibility setting
  Scenario: Keyboard shortcut works when editor button is hidden by configuration
    Given a markdown file "test.md" is open in the editor
    And the configuration setting "showEditorButton" is set to false
    And the editor button is not visible
    When the user invokes the keyboard shortcut
    Then the "typora-markdown-editor.openInTypora" command should execute
    And Typora should be launched with the file path
    And the button visibility setting should not affect shortcut functionality

  # Keyboard shortcut command execution flow
  Scenario: Keyboard shortcut executes complete command workflow
    Given a markdown file "document.md" is open in the editor
    When the user invokes the keyboard shortcut
    Then the command handler should validate the file type
    And the command handler should check for unsaved changes
    And the command handler should launch Typora with the file path
    And the workflow should be identical to button click workflow

  # Keyboard shortcut with absolute path conversion
  Scenario: Keyboard shortcut converts file path to absolute path
    Given a markdown file with a relative path is open in the editor
    When the user invokes the keyboard shortcut
    Then the file path should be converted to an absolute path
    And Typora should be launched with the absolute file path

  # Keyboard shortcut with custom Typora path
  Scenario: Keyboard shortcut uses custom Typora path from configuration
    Given a markdown file "notes.md" is open in the editor
    And a custom Typora path is configured in settings
    When the user invokes the keyboard shortcut
    Then the custom Typora path should be used to launch Typora
    And the file should be opened in Typora

  # Keyboard shortcut platform-specific behavior
  Scenario: Keyboard shortcut uses platform-specific launch command on Windows
    Given a markdown file "test.md" is open in the editor
    And the platform is Windows
    When the user invokes the keyboard shortcut
    Then the Windows-specific launch command should be used
    And Typora should be launched with the file path

  # Keyboard shortcut platform-specific behavior
  Scenario: Keyboard shortcut uses platform-specific launch command on macOS
    Given a markdown file "test.md" is open in the editor
    And the platform is macOS
    When the user invokes the keyboard shortcut
    Then the macOS-specific launch command should be used
    And Typora should be launched with the file path

  # Keyboard shortcut platform-specific behavior
  Scenario: Keyboard shortcut uses platform-specific launch command on Linux
    Given a markdown file "test.md" is open in the editor
    And the platform is Linux
    When the user invokes the keyboard shortcut
    Then the Linux-specific launch command should be used
    And Typora should be launched with the file path

  # Keyboard shortcut with multiple markdown files open
  Scenario: Keyboard shortcut operates on active markdown file
    Given multiple markdown files are open in tabs
    And "first.md" is the active editor
    When the user invokes the keyboard shortcut
    Then Typora should be launched with "first.md"
    And not with any other open file

  # Keyboard shortcut with split editors
  Scenario: Keyboard shortcut operates on active editor in split view
    Given the editor is in split view mode
    And the left pane contains "left.md"
    And the right pane contains "right.md"
    And the right pane is active
    When the user invokes the keyboard shortcut
    Then Typora should be launched with "right.md"
    And the active editor should determine which file is opened

  # Keyboard shortcut command registration in extension context
  Scenario: Keyboard shortcut command is added to extension subscriptions
    Given the Typora extension is being activated
    When the command is registered
    Then the command disposable should be added to context.subscriptions
    And the command should be properly cleaned up on deactivation

  # Keyboard shortcut logging
  Scenario: Keyboard shortcut execution is logged
    Given a markdown file "test.md" is open in the editor
    When the user invokes the keyboard shortcut
    Then the command execution should be logged to the output channel
    And the log should include the file path and timestamp

  # Keyboard shortcut with configuration error
  Scenario: Keyboard shortcut handles invalid custom Typora path
    Given a markdown file "notes.md" is open in the editor
    And an invalid custom Typora path is configured
    When the user invokes the keyboard shortcut
    Then a warning should be displayed about the invalid path
    And the extension should fall back to default path search
    And Typora should be launched if found in default locations

  # Keyboard shortcut rapid invocation
  Scenario: Keyboard shortcut handles rapid repeated invocations
    Given a markdown file "test.md" is open in the editor
    When the user invokes the keyboard shortcut multiple times rapidly
    Then each invocation should be handled independently
    And multiple Typora instances should be launched
    And no errors should occur from rapid invocation

  # Keyboard shortcut with file system permissions
  Scenario: Keyboard shortcut handles file permission errors
    Given a markdown file "protected.md" is open in the editor
    And the file has restricted permissions
    When the user invokes the keyboard shortcut
    Then the extension should handle permission errors gracefully
    And an appropriate error message should be displayed

  # Keyboard shortcut command palette integration
  Scenario: Command is available in VS Code command palette
    Given the Typora extension is activated
    When the user opens the command palette
    Then the "Open in Typora" command should be listed
    And the user should be able to execute it from the command palette
    And the behavior should be identical to using the keyboard shortcut

  # Keyboard shortcut with workspace folders
  Scenario: Keyboard shortcut works with files in workspace folders
    Given a workspace with multiple folders is open
    And a markdown file "docs/guide.md" is open from a workspace folder
    When the user invokes the keyboard shortcut
    Then the absolute path should be resolved correctly
    And Typora should be launched with the correct file path

  # Keyboard shortcut command title and description
  Scenario: Command has appropriate title and description
    Given the command is registered in package.json
    Then the command should have the title "Open in Typora"
    And the command should have a clear description
    And the command should be easily discoverable by users
