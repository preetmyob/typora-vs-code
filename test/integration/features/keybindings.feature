Feature: Keyboard Shortcuts
  As a VS Code extension
  I want to register platform-specific keyboard shortcuts
  So that users can quickly open markdown files in Typora using keyboard commands

  Background:
    Given VS Code is running with the extension installed
    And the extension is activated

  Scenario: Ctrl+Shift+T shortcut is registered on Windows
    Given the extension is running on Windows
    When I check the keybinding registry
    Then the Ctrl+Shift+T shortcut should be registered
    And the shortcut should be bound to the openInTypora command
    And the shortcut should have the when clause "editorLangId == markdown"

  Scenario: Ctrl+Shift+T shortcut is registered on Linux
    Given the extension is running on Linux
    When I check the keybinding registry
    Then the Ctrl+Shift+T shortcut should be registered
    And the shortcut should be bound to the openInTypora command
    And the shortcut should have the when clause "editorLangId == markdown"

  Scenario: Cmd+Shift+T shortcut is registered on macOS
    Given the extension is running on macOS
    When I check the keybinding registry
    Then the Cmd+Shift+T shortcut should be registered
    And the shortcut should be bound to the openInTypora command
    And the shortcut should have the when clause "editorLangId == markdown"

  Scenario: Keyboard shortcut executes command with markdown file active
    Given a saved markdown file is open in the active editor
    And the Typora mock is installed
    When I trigger the keyboard shortcut for openInTypora
    Then the openInTypora command should be executed
    And Typora should be launched with the correct file path

  Scenario: Keyboard shortcut is blocked when non-markdown file is active
    Given a JavaScript file is open in the active editor
    When I trigger the keyboard shortcut for openInTypora
    Then the openInTypora command should not be executed
    And Typora should not be launched

  Scenario: Keyboard shortcut is blocked when TypeScript file is active
    Given a TypeScript file is open in the active editor
    When I trigger the keyboard shortcut for openInTypora
    Then the openInTypora command should not be executed
    And Typora should not be launched

  Scenario: Keyboard shortcut is blocked when JSON file is active
    Given a JSON file is open in the active editor
    When I trigger the keyboard shortcut for openInTypora
    Then the openInTypora command should not be executed
    And Typora should not be launched

  Scenario: Keyboard shortcut appears in VS Code keyboard shortcuts list
    When I open the keyboard shortcuts editor
    Then the openInTypora command should be listed
    And the shortcut should display the correct key combination for the current platform
    And the when clause should be visible as "editorLangId == markdown"

  Scenario: Keyboard shortcut is searchable in keyboard shortcuts editor
    When I open the keyboard shortcuts editor
    And I search for "typora"
    Then the openInTypora command should appear in the results
    And the shortcut key combination should be displayed

  Scenario: Keyboard shortcut respects when clause for markdown files
    Given a markdown file is open in the active editor
    When I check the keybinding context
    Then the when clause "editorLangId == markdown" should evaluate to true
    And the keyboard shortcut should be active

  Scenario: Keyboard shortcut respects when clause for non-markdown files
    Given a JavaScript file is open in the active editor
    When I check the keybinding context
    Then the when clause "editorLangId == markdown" should evaluate to false
    And the keyboard shortcut should be inactive

  Scenario: Keyboard shortcut handles unsaved markdown file
    Given a markdown file with unsaved changes is open
    And the Typora mock is installed
    When I trigger the keyboard shortcut for openInTypora
    Then a save prompt should be displayed
    And the prompt should ask to save changes before opening in Typora

  Scenario: Keyboard shortcut handles new unsaved markdown file
    Given a new unsaved markdown file is open
    And the Typora mock is installed
    When I trigger the keyboard shortcut for openInTypora
    Then a save prompt should be displayed
    And the prompt should ask to save the file before opening in Typora

  Scenario: Keyboard shortcut works with multiple markdown files open
    Given multiple markdown files are open
    And a saved markdown file is in the active editor
    And the Typora mock is installed
    When I trigger the keyboard shortcut for openInTypora
    Then the openInTypora command should be executed
    And Typora should be launched with the active file's path

  Scenario: Keyboard shortcut registration persists across file switches
    Given the extension is activated
    When I switch between multiple files
    And I check the keybinding registry
    Then the keyboard shortcut should still be registered
    And the shortcut should remain functional

  Scenario: Keyboard shortcut can be executed multiple times
    Given a saved markdown file is open
    And the Typora mock is installed
    When I trigger the keyboard shortcut for openInTypora
    And I trigger the keyboard shortcut for openInTypora again
    Then both executions should succeed
    And Typora should be launched twice with the same file path

  Scenario: Keyboard shortcut handles rapid successive triggers
    Given a saved markdown file is open
    And the Typora mock is installed
    When I trigger the keyboard shortcut for openInTypora 3 times rapidly
    Then all executions should complete without errors
    And Typora should be launched 3 times

  Scenario: Keyboard shortcut is available immediately after activation
    Given the extension just activated
    And a markdown file is open
    When I immediately trigger the keyboard shortcut for openInTypora
    Then the shortcut should be active
    And the command should execute successfully

  Scenario: Keyboard shortcut binding is correct for current platform
    When I check the keybinding for the current platform
    Then the shortcut should use Ctrl+Shift+T on Windows and Linux
    Or the shortcut should use Cmd+Shift+T on macOS
    And the binding should match the package.json contribution

  Scenario: Keyboard shortcut does not conflict with VS Code defaults
    When I check the keybinding registry
    Then the openInTypora shortcut should not override any default VS Code shortcuts
    And the shortcut should be unique to the extension

  Scenario: Keyboard shortcut handles file path with spaces
    Given a saved markdown file with spaces in the path is open
    And the Typora mock is installed
    When I trigger the keyboard shortcut for openInTypora
    Then Typora should be launched with the correctly escaped file path

  Scenario: Keyboard shortcut handles file path with special characters
    Given a saved markdown file with special characters in the path is open
    And the Typora mock is installed
    When I trigger the keyboard shortcut for openInTypora
    Then Typora should be launched with the correctly escaped file path
