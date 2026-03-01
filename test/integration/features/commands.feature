Feature: Command Registration and Execution
  As a VS Code extension
  I want to register and execute commands correctly
  So that users can open markdown files in Typora through various interaction methods

  Background:
    Given VS Code is running with the extension installed
    And the extension is activated

  Scenario: openInTypora command is registered after activation
    When I check the command registry
    Then the typora-markdown-editor.openInTypora command should be registered

  Scenario: openInTypora command appears in command palette
    When I open the command palette
    Then the "Typora: Open in Typora" command should be available
    And the command should be searchable by "typora"
    And the command should be searchable by "open"

  Scenario: Command executes successfully with active markdown editor
    Given a saved markdown file is open in the active editor
    And the Typora mock is installed
    When I execute the openInTypora command
    Then the command should execute without throwing errors
    And Typora should be launched with the correct file path
    And the launch should include the absolute file path

  Scenario: Command executes successfully with markdown file in non-active editor
    Given multiple files are open
    And a saved markdown file is in the active editor
    And the Typora mock is installed
    When I execute the openInTypora command
    Then the command should execute without throwing errors
    And Typora should be launched with the active file's path

  Scenario: Command handles no active editor gracefully
    Given no file is open in the editor
    When I execute the openInTypora command
    Then an error message should be displayed
    And the error should indicate no active editor
    And Typora should not be launched

  Scenario: Command handles non-markdown file gracefully
    Given a JavaScript file is open in the active editor
    When I execute the openInTypora command
    Then an error message should be displayed
    And the error should indicate the file is not a markdown file
    And Typora should not be launched

  Scenario: Command handles unsaved file with changes
    Given a markdown file with unsaved changes is open
    And the Typora mock is installed
    When I execute the openInTypora command
    Then a save prompt should be displayed
    And the prompt should ask to save changes before opening in Typora

  Scenario: Command handles unsaved new file
    Given a new unsaved markdown file is open
    And the Typora mock is installed
    When I execute the openInTypora command
    Then a save prompt should be displayed
    And the prompt should ask to save the file before opening in Typora

  Scenario: Command proceeds after user saves file
    Given a markdown file with unsaved changes is open
    And the Typora mock is installed
    When I execute the openInTypora command
    And the user saves the file
    Then Typora should be launched with the saved file path

  Scenario: Command cancels when user declines to save
    Given a markdown file with unsaved changes is open
    When I execute the openInTypora command
    And the user cancels the save prompt
    Then Typora should not be launched
    And no error message should be displayed

  Scenario: Command handles file path with spaces
    Given a saved markdown file with spaces in the path is open
    And the Typora mock is installed
    When I execute the openInTypora command
    Then Typora should be launched with the correctly escaped file path

  Scenario: Command handles file path with special characters
    Given a saved markdown file with special characters in the path is open
    And the Typora mock is installed
    When I execute the openInTypora command
    Then Typora should be launched with the correctly escaped file path

  Scenario: Command execution is logged for debugging
    Given a saved markdown file is open
    And the Typora mock is installed
    When I execute the openInTypora command
    Then the command execution should be logged
    And the log should include the file path
    And the log should include the Typora launch command

  Scenario: Command can be executed multiple times
    Given a saved markdown file is open
    And the Typora mock is installed
    When I execute the openInTypora command
    And I execute the openInTypora command again
    Then both executions should succeed
    And Typora should be launched twice with the same file path

  Scenario: Command handles rapid successive executions
    Given a saved markdown file is open
    And the Typora mock is installed
    When I execute the openInTypora command 5 times rapidly
    Then all executions should complete without errors
    And Typora should be launched 5 times

  Scenario: Command is available immediately after activation
    Given the extension just activated
    When I immediately execute the openInTypora command
    Then the command should be available
    And the command should execute successfully

  Scenario: Command registration persists across file switches
    Given the extension is activated
    When I switch between multiple files
    And I check the command registry
    Then the openInTypora command should still be registered
    And the command should remain executable
