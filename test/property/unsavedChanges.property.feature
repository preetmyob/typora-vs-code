Feature: Unsaved Changes Handling Property Tests
  As a developer
  I want to ensure the extension correctly handles unsaved changes
  So that I don't lose work or create conflicts when opening files in Typora

  # Property 6: Unsaved Changes Prompt
  # Validates: Requirements 5.1
  # For any markdown file with unsaved changes (isDirty = true), when the user attempts
  # to open in Typora, the extension should display a prompt asking the user to save,
  # discard, or cancel.

  Scenario: Unsaved changes trigger prompt before launching Typora
    Given 100+ randomly generated markdown files with unsaved changes
    And each file has isDirty = true
    When the user attempts to open each file in Typora
    Then a prompt should be displayed for every file
    And the prompt should offer Save, Discard, and Cancel options
    And Typora should not launch until the user responds to the prompt

  # Property 7: Save Then Launch Workflow
  # Validates: Requirements 5.2
  # For any markdown file with unsaved changes, when the user chooses to save from
  # the prompt, the extension should save the file to disk and then launch Typora
  # with the saved file path.

  Scenario: Choosing Save saves the file and launches Typora
    Given 100+ randomly generated markdown files with unsaved changes
    And the user chooses to save changes
    When the save and launch workflow executes
    Then each file should be saved to disk
    And Typora should be launched with the saved file path
    And the file should no longer have unsaved changes

  # Property 8: Discard Then Launch Workflow
  # Validates: Requirements 5.3
  # For any markdown file with unsaved changes, when the user chooses to discard from
  # the prompt, the extension should launch Typora with the last saved version without
  # saving current changes.

  Scenario: Choosing Discard launches Typora without saving changes
    Given 100+ randomly generated markdown files with unsaved changes
    And the user chooses to discard changes
    When the discard and launch workflow executes
    Then no files should be saved to disk
    And Typora should be launched with the last saved version
    And the unsaved changes should remain in the editor

  # Property 9: Cancel Aborts Launch
  # Validates: Requirements 5.4
  # For any markdown file with unsaved changes, when the user chooses to cancel from
  # the prompt, the extension should abort the operation and not launch Typora.

  Scenario: Choosing Cancel aborts the launch operation
    Given 100+ randomly generated markdown files with unsaved changes
    And the user chooses to cancel the operation
    When the cancel workflow executes
    Then no files should be saved to disk
    And Typora should not be launched
    And the unsaved changes should remain in the editor
