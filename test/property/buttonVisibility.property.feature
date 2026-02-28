Feature: Button Visibility Property Tests
  As a developer
  I want to ensure the editor button visibility behaves correctly
  So that the UI adapts properly to different file types and settings

  # Property 3: Button Visibility for Markdown Files
  # Validates: Requirements 2.1
  # For any markdown file that becomes the active editor, the extension should display
  # the Editor_Button in the toolbar (when the showEditorButton setting is enabled).

  Scenario: Editor button is visible for any markdown file
    Given 100+ randomly generated markdown files with various extensions and language modes
    And the showEditorButton setting is enabled
    When each file becomes the active editor
    Then the Editor_Button should be visible in the toolbar for all files
    And the button should be positioned in the editor title menu area

  # Property 4: Non-Markdown Files Disable Functionality
  # Validates: Requirements 2.2, 3.3, 4.4
  # For any non-markdown file, the extension should hide the Editor_Button and display
  # an informative message if the keyboard shortcut is invoked.

  Scenario: Non-markdown files hide button and disable functionality
    Given 100+ randomly generated non-markdown files with various extensions
    When each file becomes the active editor
    Then the Editor_Button should be hidden for all files
    And if the keyboard shortcut is invoked, an informative message should be displayed
    And the message should indicate the command only works with markdown files

  # Property 12: Button Setting Independence
  # Validates: Requirements 7.4
  # For any configuration state where showEditorButton is disabled, the extension should
  # hide the Editor_Button but keep the keyboard shortcut command fully functional.

  Scenario: Disabling button setting hides button but keeps shortcut functional
    Given 100+ randomly generated markdown files
    And the showEditorButton setting is disabled
    When each file becomes the active editor
    Then the Editor_Button should be hidden for all files
    And the keyboard shortcut command should remain fully functional
    And invoking the shortcut should trigger the open-in-Typora workflow
