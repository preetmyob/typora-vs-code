Feature: UI Components and Editor Button Provider
  As a developer
  I want the editor button to appear only for markdown files
  So that I have quick access to Typora functionality when appropriate

  Background:
    Given the Typora extension is activated
    And the editor button provider is initialized

  # Requirement 2.1: Button visibility for markdown files
  Scenario: Display button when markdown file with .md extension is active
    Given a markdown file "document.md" is open in the editor
    When the editor becomes active
    Then the "Open in Typora" button should be visible in the editor toolbar
    And the button should be positioned in the navigation group

  # Requirement 2.1: Button visibility for markdown files with .markdown extension
  Scenario: Display button when markdown file with .markdown extension is active
    Given a markdown file "readme.markdown" is open in the editor
    When the editor becomes active
    Then the "Open in Typora" button should be visible in the editor toolbar

  # Requirement 2.1: Button visibility for files with markdown language mode
  Scenario: Display button when file has markdown language mode
    Given a file "notes.txt" with markdown language mode is open in the editor
    When the editor becomes active
    Then the "Open in Typora" button should be visible in the editor toolbar

  # Requirement 2.2: Button hidden for non-markdown files
  Scenario: Hide button when non-markdown file is active
    Given a non-markdown file "script.js" is open in the editor
    When the editor becomes active
    Then the "Open in Typora" button should not be visible in the editor toolbar

  # Requirement 2.2: Button hidden for text files
  Scenario: Hide button when text file without markdown mode is active
    Given a text file "data.txt" is open in the editor
    When the editor becomes active
    Then the "Open in Typora" button should not be visible in the editor toolbar

  # Requirement 2.2: Button hidden when no editor is active
  Scenario: Hide button when no editor is active
    Given no file is open in the editor
    When the editor state changes
    Then the "Open in Typora" button should not be visible in the editor toolbar

  # Requirement 2.4: Button visibility updates on editor change
  Scenario: Update button visibility when switching from markdown to non-markdown file
    Given a markdown file "notes.md" is open in the editor
    And the "Open in Typora" button is visible
    When the user switches to a non-markdown file "code.py"
    Then the "Open in Typora" button should not be visible in the editor toolbar

  # Requirement 2.4: Button visibility updates on editor change
  Scenario: Update button visibility when switching from non-markdown to markdown file
    Given a non-markdown file "styles.css" is open in the editor
    And the "Open in Typora" button is not visible
    When the user switches to a markdown file "guide.md"
    Then the "Open in Typora" button should be visible in the editor toolbar

  # Requirement 7.4: Configuration setting controls button visibility
  Scenario: Hide button when showEditorButton setting is disabled
    Given a markdown file "test.md" is open in the editor
    And the configuration setting "showEditorButton" is set to false
    When the editor becomes active
    Then the "Open in Typora" button should not be visible in the editor toolbar

  # Requirement 7.4: Configuration setting controls button visibility
  Scenario: Show button when showEditorButton setting is enabled
    Given a markdown file "test.md" is open in the editor
    And the configuration setting "showEditorButton" is set to true
    When the editor becomes active
    Then the "Open in Typora" button should be visible in the editor toolbar

  # Requirement 7.4: Button visibility updates when configuration changes
  Scenario: Update button visibility when showEditorButton setting changes from true to false
    Given a markdown file "document.md" is open in the editor
    And the configuration setting "showEditorButton" is set to true
    And the "Open in Typora" button is visible
    When the configuration setting "showEditorButton" is changed to false
    Then the "Open in Typora" button should not be visible in the editor toolbar

  # Requirement 7.4: Button visibility updates when configuration changes
  Scenario: Update button visibility when showEditorButton setting changes from false to true
    Given a markdown file "document.md" is open in the editor
    And the configuration setting "showEditorButton" is set to false
    And the "Open in Typora" button is not visible
    When the configuration setting "showEditorButton" is changed to true
    Then the "Open in Typora" button should be visible in the editor toolbar

  # Requirement 7.4: Keyboard shortcut remains functional when button is hidden
  Scenario: Keyboard shortcut works when button is hidden by configuration
    Given a markdown file "test.md" is open in the editor
    And the configuration setting "showEditorButton" is set to false
    And the "Open in Typora" button is not visible
    When the user invokes the keyboard shortcut
    Then the open-in-Typora command should execute successfully
    And Typora should be launched with the file path

  # Editor change listener registration
  Scenario: Register editor change listener on activation
    Given the Typora extension is being activated
    When the editor button provider is initialized
    Then an editor change listener should be registered
    And the listener should be added to the extension subscriptions

  # Editor change listener behavior
  Scenario: Editor change listener updates button visibility
    Given the editor change listener is registered
    And a markdown file "first.md" is open in the editor
    When the active editor changes to a different file
    Then the button visibility should be re-evaluated
    And the button state should update accordingly

  # Configuration change listener registration
  Scenario: Register configuration change listener on activation
    Given the Typora extension is being activated
    When the editor button provider is initialized
    Then a configuration change listener should be registered
    And the listener should be added to the extension subscriptions

  # Configuration change listener behavior
  Scenario: Configuration change listener updates button visibility
    Given the configuration change listener is registered
    And a markdown file "test.md" is open in the editor
    When the "showEditorButton" configuration setting changes
    Then the button visibility should be re-evaluated
    And the button state should update accordingly

  # Button visibility logic combines file type and configuration
  Scenario: Button visible only when both conditions are met
    Given a markdown file "notes.md" is open in the editor
    And the configuration setting "showEditorButton" is set to true
    When the button visibility is evaluated
    Then the button should be visible
    And both the file type check and configuration check should pass

  # Button visibility logic - file type check fails
  Scenario: Button hidden when file type check fails
    Given a non-markdown file "data.json" is open in the editor
    And the configuration setting "showEditorButton" is set to true
    When the button visibility is evaluated
    Then the button should not be visible
    And the file type check should fail

  # Button visibility logic - configuration check fails
  Scenario: Button hidden when configuration check fails
    Given a markdown file "readme.md" is open in the editor
    And the configuration setting "showEditorButton" is set to false
    When the button visibility is evaluated
    Then the button should not be visible
    And the configuration check should fail

  # Button uses FileValidator for file type checking
  Scenario: Button provider uses FileValidator to check file type
    Given the editor button provider is initialized with a FileValidator
    And a file is open in the editor
    When the button visibility is evaluated
    Then the FileValidator should be used to check if the file is markdown
    And the result should determine button visibility

  # Button uses ConfigurationManager for settings
  Scenario: Button provider uses ConfigurationManager to check settings
    Given the editor button provider is initialized with a ConfigurationManager
    And a markdown file is open in the editor
    When the button visibility is evaluated
    Then the ConfigurationManager should be used to get the showEditorButton setting
    And the result should determine button visibility

  # Button icon and title
  Scenario: Button displays correct icon and title
    Given the "Open in Typora" button is configured in package.json
    Then the button should have the title "Open in Typora"
    And the button should display an appropriate icon
    And the icon should indicate external editing functionality

  # Button positioning in editor toolbar
  Scenario: Button positioned in editor title menu navigation group
    Given the "Open in Typora" button is configured in package.json
    Then the button should be positioned in the "editor/title" menu
    And the button should be in the "navigation" group
    And the button should appear in the editor toolbar when visible

  # Button command binding
  Scenario: Button executes correct command when clicked
    Given the "Open in Typora" button is visible in the editor toolbar
    And a markdown file "test.md" is open in the editor
    When the user clicks the button
    Then the "typora-markdown-editor.openInTypora" command should be executed
    And the command handler should process the request

  # Multiple editor instances
  Scenario: Button visibility updates correctly with multiple editors
    Given multiple editor tabs are open
    And the first tab contains a markdown file "first.md"
    And the second tab contains a non-markdown file "second.js"
    When the user switches between tabs
    Then the button visibility should update for each active editor
    And the button should be visible only when a markdown tab is active

  # Untitled markdown documents
  Scenario: Button visible for untitled markdown documents
    Given an untitled document with markdown language mode is open
    When the editor becomes active
    Then the "Open in Typora" button should be visible in the editor toolbar

  # Button visibility with split editors
  Scenario: Button visibility reflects active editor in split view
    Given the editor is in split view mode
    And the left pane contains a markdown file "left.md"
    And the right pane contains a non-markdown file "right.ts"
    When the left pane is active
    Then the "Open in Typora" button should be visible
    When the right pane is active
    Then the "Open in Typora" button should not be visible

  # Dependency injection
  Scenario: Button provider initialized with correct dependencies
    Given the Typora extension is being activated
    When the editor button provider is created
    Then it should be initialized with a FileValidator instance
    And it should be initialized with a ConfigurationManager instance
    And both dependencies should be properly injected

  # Cleanup on deactivation
  Scenario: Button provider cleans up listeners on deactivation
    Given the editor button provider is initialized
    And listeners are registered for editor changes and configuration changes
    When the extension is deactivated
    Then all registered listeners should be disposed
    And resources should be cleaned up properly
