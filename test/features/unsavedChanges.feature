Feature: Unsaved Changes Handling
  As a developer
  I want to be notified about unsaved changes before opening in Typora
  So that I don't lose my work or create conflicts

  Background:
    Given the Typora extension is activated
    And Typora is installed on the system

  # Requirement 5.1: Prompt display when file has unsaved changes
  Scenario: Display prompt when opening file with unsaved changes
    Given a markdown file "test.md" is open in the editor
    And the file has unsaved changes
    When the user triggers the open-in-Typora command
    Then a prompt should be displayed asking to save changes
    And the prompt should offer "Save", "Discard", and "Cancel" options
    And Typora should not be launched yet

  # Requirement 5.2: Save action workflow
  Scenario: Save changes and then launch Typora
    Given a markdown file "document.md" is open in the editor
    And the file has unsaved changes
    When the user triggers the open-in-Typora command
    And the user chooses to save changes from the prompt
    Then the file should be saved to disk
    And Typora should be launched with the saved file path

  # Requirement 5.3: Discard action workflow
  Scenario: Discard changes and launch Typora with last saved version
    Given a markdown file "notes.md" is open in the editor
    And the file has unsaved changes
    When the user triggers the open-in-Typora command
    And the user chooses to discard changes from the prompt
    Then the file should not be saved
    And Typora should be launched with the last saved version

  # Requirement 5.4: Cancel action workflow
  Scenario: Cancel the operation and do not launch Typora
    Given a markdown file "readme.md" is open in the editor
    And the file has unsaved changes
    When the user triggers the open-in-Typora command
    And the user chooses to cancel from the prompt
    Then the file should not be saved
    And Typora should not be launched
    And the operation should be aborted

  # No unsaved changes - direct launch
  Scenario: Launch Typora directly when file has no unsaved changes
    Given a markdown file "clean.md" is open in the editor
    And the file has no unsaved changes
    When the user triggers the open-in-Typora command
    Then no prompt should be displayed
    And Typora should be launched immediately with the file path

  # Requirement 5.2: Save failure handling
  Scenario: Handle save failure when user chooses to save
    Given a markdown file "protected.md" is open in the editor
    And the file has unsaved changes
    And the file cannot be saved due to permissions
    When the user triggers the open-in-Typora command
    And the user chooses to save changes from the prompt
    Then an error message should be displayed
    And the error message should indicate the save failed
    And Typora should not be launched

  # Save failure with read-only file
  Scenario: Handle save failure for read-only file
    Given a markdown file "readonly.md" is open in the editor
    And the file is marked as read-only
    And the file has unsaved changes
    When the user triggers the open-in-Typora command
    And the user chooses to save changes from the prompt
    Then an error message should be displayed
    And the error message should indicate the file is read-only
    And Typora should not be launched

  # Multiple unsaved changes scenarios
  Scenario: Handle unsaved changes with keyboard shortcut trigger
    Given a markdown file "shortcut.md" is open in the editor
    And the file has unsaved changes
    When the user invokes the keyboard shortcut
    Then a prompt should be displayed asking to save changes
    And the prompt should offer "Save", "Discard", and "Cancel" options

  # Unsaved changes with button click trigger
  Scenario: Handle unsaved changes with editor button trigger
    Given a markdown file "button.md" is open in the editor
    And the file has unsaved changes
    When the user clicks the "Open in Typora" editor button
    Then a prompt should be displayed asking to save changes
    And the prompt should offer "Save", "Discard", and "Cancel" options

  # Edge case: Prompt dismissed without selection
  Scenario: Handle prompt dismissal without making a selection
    Given a markdown file "dismissed.md" is open in the editor
    And the file has unsaved changes
    When the user triggers the open-in-Typora command
    And the user dismisses the prompt without selecting an option
    Then the operation should be treated as cancelled
    And Typora should not be launched
    And the file should remain in its current state
