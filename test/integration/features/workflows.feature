Feature: Complete User Workflows
  As a VS Code extension
  I want to support complete end-to-end user workflows
  So that users can open markdown files in Typora through multiple interaction methods seamlessly

  Background:
    Given VS Code is running with the extension installed
    And the extension is activated
    And the Typora mock is installed

  # Requirement 7.1: Toolbar button workflow executes completely
  Scenario: Complete workflow - Open file via toolbar button click
    Given the showEditorButton setting is enabled
    And a saved markdown file is open
    When I click the Open in Typora toolbar button
    Then the openInTypora command should be executed
    And Typora should be launched with the correct file path
    And the workflow should complete without errors

  Scenario: Toolbar button workflow with file containing spaces in path
    Given the showEditorButton setting is enabled
    And a saved markdown file with spaces in the path is open
    When I click the Open in Typora toolbar button
    Then Typora should be launched with the correctly escaped file path
    And the workflow should complete without errors

  Scenario: Toolbar button workflow with custom Typora path
    Given the showEditorButton setting is enabled
    And the typoraPath setting is set to "/custom/typora/path"
    And a saved markdown file is open
    When I click the Open in Typora toolbar button
    Then Typora should be launched using the custom path
    And the workflow should complete without errors

  # Requirement 7.2: Keyboard shortcut workflow executes completely
  Scenario: Complete workflow - Open file via keyboard shortcut
    Given a saved markdown file is open
    When I trigger the keyboard shortcut for openInTypora
    Then the openInTypora command should be executed
    And Typora should be launched with the correct file path
    And the workflow should complete without errors

  Scenario: Keyboard shortcut workflow on Windows
    Given the extension is running on Windows
    And a saved markdown file is open
    When I press Ctrl+Shift+T
    Then the openInTypora command should be executed
    And Typora should be launched with the correct file path
    And the workflow should complete without errors

  Scenario: Keyboard shortcut workflow on macOS
    Given the extension is running on macOS
    And a saved markdown file is open
    When I press Cmd+Shift+T
    Then the openInTypora command should be executed
    And Typora should be launched with the correct file path
    And the workflow should complete without errors

  Scenario: Keyboard shortcut workflow on Linux
    Given the extension is running on Linux
    And a saved markdown file is open
    When I press Ctrl+Shift+T
    Then the openInTypora command should be executed
    And Typora should be launched with the correct file path
    And the workflow should complete without errors

  Scenario: Keyboard shortcut workflow with file containing special characters
    Given a saved markdown file with special characters in the path is open
    When I trigger the keyboard shortcut for openInTypora
    Then Typora should be launched with the correctly escaped file path
    And the workflow should complete without errors

  # Requirement 7.3: Command palette workflow executes completely
  Scenario: Complete workflow - Open file via command palette
    Given a saved markdown file is open
    When I open the command palette
    And I execute the "Typora: Open in Typora" command
    Then the openInTypora command should be executed
    And Typora should be launched with the correct file path
    And the workflow should complete without errors

  Scenario: Command palette workflow with search by "typora"
    Given a saved markdown file is open
    When I open the command palette
    And I search for "typora"
    And I select the "Typora: Open in Typora" command
    Then the openInTypora command should be executed
    And Typora should be launched with the correct file path
    And the workflow should complete without errors

  Scenario: Command palette workflow with search by "open"
    Given a saved markdown file is open
    When I open the command palette
    And I search for "open"
    And I select the "Typora: Open in Typora" command from the results
    Then the openInTypora command should be executed
    And Typora should be launched with the correct file path
    And the workflow should complete without errors

  Scenario: Command palette workflow with partial command name
    Given a saved markdown file is open
    When I open the command palette
    And I search for "open in typ"
    And I select the matching command
    Then the openInTypora command should be executed
    And Typora should be launched with the correct file path
    And the workflow should complete without errors

  # Requirement 7.4: Unsaved file workflow shows save prompt
  Scenario: Complete workflow - Unsaved file prompts for save via toolbar button
    Given the showEditorButton setting is enabled
    And a markdown file with unsaved changes is open
    When I click the Open in Typora toolbar button
    Then a save prompt should be displayed
    And the prompt should ask to save changes before opening in Typora
    And the workflow should wait for user response

  Scenario: Complete workflow - Unsaved file prompts for save via keyboard shortcut
    Given a markdown file with unsaved changes is open
    When I trigger the keyboard shortcut for openInTypora
    Then a save prompt should be displayed
    And the prompt should ask to save changes before opening in Typora
    And the workflow should wait for user response

  Scenario: Complete workflow - Unsaved file prompts for save via command palette
    Given a markdown file with unsaved changes is open
    When I open the command palette
    And I execute the "Typora: Open in Typora" command
    Then a save prompt should be displayed
    And the prompt should ask to save changes before opening in Typora
    And the workflow should wait for user response

  Scenario: Unsaved file workflow - User saves and continues
    Given a markdown file with unsaved changes is open
    When I trigger the keyboard shortcut for openInTypora
    And the user saves the file
    Then Typora should be launched with the saved file path
    And the workflow should complete without errors

  Scenario: Unsaved file workflow - User cancels save prompt
    Given a markdown file with unsaved changes is open
    When I trigger the keyboard shortcut for openInTypora
    And the user cancels the save prompt
    Then Typora should not be launched
    And no error message should be displayed
    And the workflow should complete gracefully

  Scenario: New unsaved file workflow prompts for save
    Given a new unsaved markdown file is open
    When I trigger the keyboard shortcut for openInTypora
    Then a save prompt should be displayed
    And the prompt should ask to save the file before opening in Typora
    And the workflow should wait for user response

  Scenario: New unsaved file workflow - User saves with new filename
    Given a new unsaved markdown file is open
    When I trigger the keyboard shortcut for openInTypora
    And the user saves the file with a new filename
    Then Typora should be launched with the new file path
    And the workflow should complete without errors

  # Requirement 7.5: Command operates on active file when multiple files are open
  Scenario: Complete workflow - Multiple files open, command operates on active file
    Given multiple markdown files are open
    And file "document1.md" is in the active editor
    When I trigger the keyboard shortcut for openInTypora
    Then Typora should be launched with the path to "document1.md"
    And Typora should not be launched with paths to other files
    And the workflow should complete without errors

  Scenario: Multiple files workflow - Switch active file and execute command
    Given multiple markdown files are open
    And file "document1.md" is in the active editor
    When I switch to file "document2.md"
    And I trigger the keyboard shortcut for openInTypora
    Then Typora should be launched with the path to "document2.md"
    And Typora should not be launched with the path to "document1.md"
    And the workflow should complete without errors

  Scenario: Multiple files workflow - Toolbar button operates on active file
    Given the showEditorButton setting is enabled
    And multiple markdown files are open
    And file "document1.md" is in the active editor
    When I click the Open in Typora toolbar button
    Then Typora should be launched with the path to "document1.md"
    And Typora should not be launched with paths to other files
    And the workflow should complete without errors

  Scenario: Multiple files workflow - Command palette operates on active file
    Given multiple markdown files are open
    And file "document2.md" is in the active editor
    When I open the command palette
    And I execute the "Typora: Open in Typora" command
    Then Typora should be launched with the path to "document2.md"
    And Typora should not be launched with paths to other files
    And the workflow should complete without errors

  Scenario: Multiple files workflow - Mixed file types, command operates on active markdown
    Given a markdown file "document.md" is open
    And a JavaScript file "script.js" is open
    And a TypeScript file "code.ts" is open
    And file "document.md" is in the active editor
    When I trigger the keyboard shortcut for openInTypora
    Then Typora should be launched with the path to "document.md"
    And the workflow should complete without errors

  Scenario: Multiple files workflow - Switch from non-markdown to markdown and execute
    Given a JavaScript file "script.js" is open
    And a markdown file "document.md" is open
    And file "script.js" is in the active editor
    When I switch to file "document.md"
    And I trigger the keyboard shortcut for openInTypora
    Then Typora should be launched with the path to "document.md"
    And the workflow should complete without errors

  Scenario: Multiple files workflow - Rapid file switching with command execution
    Given multiple markdown files are open
    And file "document1.md" is in the active editor
    When I switch to file "document2.md"
    And I trigger the keyboard shortcut for openInTypora
    And I switch to file "document3.md"
    And I trigger the keyboard shortcut for openInTypora
    Then Typora should be launched with the path to "document2.md" first
    And Typora should be launched with the path to "document3.md" second
    And both workflows should complete without errors

  Scenario: Multiple files workflow - Unsaved active file with other saved files open
    Given multiple markdown files are open
    And file "document1.md" is saved
    And file "document2.md" has unsaved changes
    And file "document2.md" is in the active editor
    When I trigger the keyboard shortcut for openInTypora
    Then a save prompt should be displayed for "document2.md"
    And the prompt should not mention "document1.md"
    And the workflow should wait for user response

  # Edge cases and error handling
  Scenario: Workflow handles no active editor gracefully
    Given no file is open in the editor
    When I execute the openInTypora command via command palette
    Then an error message should be displayed
    And the error should indicate no active editor
    And Typora should not be launched
    And the workflow should complete with error handling

  Scenario: Workflow handles non-markdown active file gracefully
    Given a JavaScript file is open in the active editor
    When I execute the openInTypora command via command palette
    Then an error message should be displayed
    And the error should indicate the file is not a markdown file
    And Typora should not be launched
    And the workflow should complete with error handling

  Scenario: Workflow handles Typora launch failure gracefully
    Given a saved markdown file is open
    And the Typora mock is configured to simulate launch failure
    When I trigger the keyboard shortcut for openInTypora
    Then an error should be caught and handled
    And an error message should be displayed to the user
    And the workflow should complete with error handling

  # Integration scenarios combining multiple features
  Scenario: Complete workflow - Configuration change affects subsequent workflow
    Given the showEditorButton setting is enabled
    And the typoraPath setting is set to "/path1"
    And a saved markdown file is open
    When I click the Open in Typora toolbar button
    Then Typora should be launched using "/path1"
    When I change the typoraPath setting to "/path2"
    And I trigger the keyboard shortcut for openInTypora
    Then Typora should be launched using "/path2"
    And both workflows should complete without errors

  Scenario: Complete workflow - Button visibility change during workflow
    Given the showEditorButton setting is enabled
    And a saved markdown file is open
    And the toolbar button is visible
    When I change the showEditorButton setting to disabled
    Then the toolbar button should not be visible
    When I trigger the keyboard shortcut for openInTypora
    Then Typora should still be launched with the correct file path
    And the workflow should complete without errors

  Scenario: Complete workflow - Multiple interaction methods on same file
    Given the showEditorButton setting is enabled
    And a saved markdown file is open
    When I click the Open in Typora toolbar button
    Then Typora should be launched with the correct file path
    When I trigger the keyboard shortcut for openInTypora
    Then Typora should be launched with the correct file path again
    When I open the command palette
    And I execute the "Typora: Open in Typora" command
    Then Typora should be launched with the correct file path a third time
    And all three workflows should complete without errors

  Scenario: Complete workflow - File edited between command executions
    Given a saved markdown file is open
    When I trigger the keyboard shortcut for openInTypora
    Then Typora should be launched with the correct file path
    When I edit the file and save the changes
    And I trigger the keyboard shortcut for openInTypora again
    Then Typora should be launched with the same file path
    And both workflows should complete without errors

  Scenario: Complete workflow - Extension activation via command execution
    Given VS Code is running with the extension not yet activated
    And a markdown file is open
    When I open the command palette
    And I execute the "Typora: Open in Typora" command
    Then the extension should activate before executing the command
    And Typora should be launched with the correct file path
    And the workflow should complete without errors

  Scenario: Workflow performance - Command executes within reasonable time
    Given a saved markdown file is open
    When I trigger the keyboard shortcut for openInTypora
    Then the command should execute within 2 seconds
    And Typora should be launched successfully
    And the workflow should complete without errors

  Scenario: Workflow reliability - Multiple sequential executions succeed
    Given a saved markdown file is open
    When I trigger the keyboard shortcut for openInTypora
    And I wait for the workflow to complete
    And I trigger the keyboard shortcut for openInTypora again
    And I wait for the workflow to complete
    And I trigger the keyboard shortcut for openInTypora a third time
    Then all three executions should succeed
    And Typora should be launched three times
    And all workflows should complete without errors

  Scenario: Workflow reliability - Rapid successive executions are handled
    Given a saved markdown file is open
    When I trigger the keyboard shortcut for openInTypora 5 times rapidly
    Then all executions should be handled without errors
    And Typora should be launched 5 times
    And the workflow should remain stable
