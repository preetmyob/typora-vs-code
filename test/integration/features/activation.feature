Feature: Extension Activation
  As a VS Code extension
  I want to activate correctly based on specific events
  So that users can access extension functionality when working with markdown files

  Background:
    Given VS Code is running with the extension installed

  Scenario: Extension activates when markdown file is opened
    When I open a markdown file
    Then the extension should be activated
    And the activation should complete without errors

  Scenario: Extension activates when openInTypora command is executed
    Given the extension is not yet activated
    When I execute the openInTypora command
    Then the extension should activate before executing the command
    And the activation should complete without errors

  Scenario: Extension does not activate for non-markdown files
    When I open a JavaScript file
    Then the extension should not be activated

  Scenario: Extension does not activate for TypeScript files
    When I open a TypeScript file
    Then the extension should not be activated

  Scenario: Extension does not activate for JSON files
    When I open a JSON file
    Then the extension should not be activated

  Scenario: Extension exports expected API surface
    Given the extension is activated
    When I check the extension's exported API
    Then the API should be defined
    And the API should match the expected interface

  Scenario: Extension activation is idempotent
    Given the extension is already activated
    When I open another markdown file
    Then the extension should remain activated
    And no duplicate activation should occur

  Scenario: Extension activation state persists across file switches
    Given the extension is activated by opening a markdown file
    When I switch to a non-markdown file
    And I switch back to a markdown file
    Then the extension should still be activated
    And no re-activation should be required

  Scenario: Extension handles activation errors gracefully
    Given the extension encounters an error during activation
    When the activation process fails
    Then the extension should log the error
    And VS Code should display an appropriate error message

  Scenario: Extension activation completes within timeout
    When I open a markdown file
    Then the extension should activate within 5 seconds
    And the activation should not block the editor
