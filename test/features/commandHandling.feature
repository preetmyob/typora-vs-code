Feature: Command Handler Orchestration
  As a developer
  I want the command handler to orchestrate the complete workflow
  So that opening files in Typora is reliable and handles all scenarios

  Background:
    Given the Typora extension is activated
    And Typora is installed on the system

  # Requirement 1.1: Successful execution via button click
  Scenario: Successfully execute complete workflow via button click
    Given a markdown file "test.md" is open in the editor
    And the file has no unsaved changes
    When the user clicks the "Open in Typora" editor button
    Then the file should be validated as markdown
    And no unsaved changes prompt should be displayed
    And Typora should be launched with the file path
    And the operation should complete successfully

  # Requirement 1.2: Successful execution via keyboard shortcut
  Scenario: Successfully execute complete workflow via keyboard shortcut
    Given a markdown file "document.md" is open in the editor
    And the file has no unsaved changes
    When the user invokes the keyboard shortcut
    Then the file should be validated as markdown
    And no unsaved changes prompt should be displayed
    And Typora should be launched with the file path
    And the operation should complete successfully

  # Requirement 1.1, 1.2: Workflow integration with unsaved changes
  Scenario: Execute workflow with unsaved changes and save action
    Given a markdown file "notes.md" is open in the editor
    And the file has unsaved changes
    When the user triggers the open-in-Typora command
    Then the file should be validated as markdown
    And a prompt should be displayed asking to save changes
    When the user chooses to save changes from the prompt
    Then the file should be saved to disk
    And Typora should be launched with the saved file path
    And the operation should complete successfully

  # Workflow integration with discard action
  Scenario: Execute workflow with unsaved changes and discard action
    Given a markdown file "readme.md" is open in the editor
    And the file has unsaved changes
    When the user triggers the open-in-Typora command
    Then the file should be validated as markdown
    And a prompt should be displayed asking to save changes
    When the user chooses to discard changes from the prompt
    Then the file should not be saved
    And Typora should be launched with the last saved version
    And the operation should complete successfully

  # Workflow integration with cancel action
  Scenario: Execute workflow with unsaved changes and cancel action
    Given a markdown file "draft.md" is open in the editor
    And the file has unsaved changes
    When the user triggers the open-in-Typora command
    Then the file should be validated as markdown
    And a prompt should be displayed asking to save changes
    When the user chooses to cancel from the prompt
    Then the file should not be saved
    And Typora should not be launched
    And the operation should be aborted

  # Requirement 1.3: Error handling - Invalid file type
  Scenario: Handle invalid file type error
    Given a non-markdown file "script.js" is open in the editor
    When the user triggers the open-in-Typora command
    Then the file validation should fail
    And an information message should be displayed
    And the message should indicate the command only works with markdown files
    And Typora should not be launched
    And the error should be logged to the output channel

  # Requirement 1.3: Error handling - No active editor
  Scenario: Handle no active editor error
    Given no file is open in the editor
    When the user triggers the open-in-Typora command
    Then the file validation should fail
    And an information message should be displayed
    And the message should indicate no markdown file is open
    And Typora should not be launched
    And the error should be logged to the output channel

  # Requirement 1.3: Error handling - Typora not found
  Scenario: Handle Typora not found error
    Given a markdown file "test.md" is open in the editor
    And the file has no unsaved changes
    And Typora is not installed on the system
    When the user triggers the open-in-Typora command
    Then the file should be validated as markdown
    And no unsaved changes prompt should be displayed
    And the Typora launcher should fail to find Typora
    And an error message should be displayed
    And the error message should indicate Typora is not found
    And the error should be logged to the output channel

  # Requirement 1.3: Error handling - Save failure
  Scenario: Handle save failure error
    Given a markdown file "protected.md" is open in the editor
    And the file has unsaved changes
    And the file cannot be saved due to permissions
    When the user triggers the open-in-Typora command
    Then the file should be validated as markdown
    And a prompt should be displayed asking to save changes
    When the user chooses to save changes from the prompt
    Then the save operation should fail
    And an error message should be displayed
    And the error message should indicate the save failed
    And Typora should not be launched
    And the error should be logged to the output channel

  # Requirement 1.3: Error handling - Launch failure
  Scenario: Handle Typora launch failure error
    Given a markdown file "test.md" is open in the editor
    And the file has no unsaved changes
    And Typora is installed on the system
    And the Typora process fails to start
    When the user triggers the open-in-Typora command
    Then the file should be validated as markdown
    And no unsaved changes prompt should be displayed
    And the Typora launcher should fail to start the process
    And an error message should be displayed
    And the error message should indicate launch failure
    And the error should be logged to the output channel

  # Error logging - Detailed error information
  Scenario: Log detailed error information for Typora not found
    Given a markdown file "test.md" is open in the editor
    And Typora is not installed on the system
    When the user triggers the open-in-Typora command
    Then an error should be logged to the output channel
    And the log should include a timestamp
    And the log should include the error type "TYPORA_NOT_FOUND"
    And the log should include the file path
    And the log should include the platform information

  # Error logging - Launch failure details
  Scenario: Log detailed error information for launch failure
    Given a markdown file "test.md" is open in the editor
    And Typora is installed on the system
    And the Typora process fails to start
    When the user triggers the open-in-Typora command
    Then an error should be logged to the output channel
    And the log should include a timestamp
    And the log should include the error type "LAUNCH_FAILED"
    And the log should include the file path
    And the log should include the error details

  # Workflow orchestration - Correct sequence
  Scenario: Verify correct workflow sequence execution
    Given a markdown file "sequence.md" is open in the editor
    And the file has no unsaved changes
    When the user triggers the open-in-Typora command
    Then the workflow should execute in the correct order:
      | Step | Action                    |
      | 1    | Validate file is markdown |
      | 2    | Check for unsaved changes |
      | 3    | Launch Typora             |
    And each step should complete before the next begins

  # Workflow orchestration - Early termination on validation failure
  Scenario: Terminate workflow early when file validation fails
    Given a non-markdown file "data.json" is open in the editor
    When the user triggers the open-in-Typora command
    Then the file validation should fail
    And the unsaved changes handler should not be invoked
    And the Typora launcher should not be invoked
    And an error message should be displayed

  # Workflow orchestration - Early termination on cancel
  Scenario: Terminate workflow early when user cancels unsaved changes prompt
    Given a markdown file "cancel.md" is open in the editor
    And the file has unsaved changes
    When the user triggers the open-in-Typora command
    And the user chooses to cancel from the prompt
    Then the Typora launcher should not be invoked
    And the operation should be aborted gracefully

  # Multiple trigger methods produce same result
  Scenario: Button click and keyboard shortcut produce identical results
    Given a markdown file "identical.md" is open in the editor
    And the file has no unsaved changes
    When the user clicks the "Open in Typora" editor button
    Then the workflow should execute successfully
    When the user invokes the keyboard shortcut on the same file
    Then the workflow should execute successfully
    And both executions should produce identical results

  # Command handler dependency injection
  Scenario: Command handler uses injected dependencies correctly
    Given the command handler is initialized with dependencies
    And the dependencies include FileValidator, UnsavedChangesHandler, and TyporaLauncher
    When the user triggers the open-in-Typora command
    Then the command handler should use the FileValidator to validate the file
    And the command handler should use the UnsavedChangesHandler to handle unsaved changes
    And the command handler should use the TyporaLauncher to launch Typora
    And the dependencies should be called in the correct order
