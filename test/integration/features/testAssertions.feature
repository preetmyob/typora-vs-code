Feature: Test Assertion Helpers
  As a test infrastructure component
  I want to provide domain-specific assertions for common test scenarios
  So that integration tests can verify extension behavior with clear and meaningful assertions

  Background:
    Given the test assertion helpers are initialized
    And VS Code is running with the extension installed

  Scenario: Assert extension is activated
    Given the extension has been activated
    When I assert the extension is activated
    Then the assertion should pass without errors
    And the extension should be in the active state

  Scenario: Assert extension is not activated
    Given the extension has not been activated yet
    When I assert the extension is activated
    Then the assertion should fail with a clear error message
    And the error should indicate the extension is not active

  Scenario: Assert command is registered
    Given the extension is activated
    And a command has been registered
    When I assert the command is registered
    Then the assertion should pass without errors
    And the command should be available in the command registry

  Scenario: Assert command is not registered
    Given the extension is activated
    And a command has not been registered
    When I assert the command is registered
    Then the assertion should fail with a clear error message
    And the error should indicate the command is not found

  Scenario: Assert toolbar button is visible
    Given the extension is activated
    And a markdown file is open
    And the showEditorButton setting is enabled
    When I assert the toolbar button is visible
    Then the assertion should pass without errors
    And the button should be present in the editor toolbar

  Scenario: Assert toolbar button is not visible
    Given the extension is activated
    And a non-markdown file is open
    When I assert the toolbar button is visible
    Then the assertion should fail with a clear error message
    And the error should indicate the button is not visible

  Scenario: Assert configuration value matches expected
    Given the extension is activated
    And a configuration value has been set
    When I assert the configuration value matches the expected value
    Then the assertion should pass without errors
    And the configuration should contain the correct value

  Scenario: Assert configuration value does not match
    Given the extension is activated
    And a configuration value has been set
    When I assert the configuration value matches a different expected value
    Then the assertion should fail with a clear error message
    And the error should show both expected and actual values

  Scenario: Assert keybinding is registered
    Given the extension is activated
    And a keybinding has been registered
    When I assert the keybinding is registered
    Then the assertion should pass without errors
    And the keybinding should be available in the keybinding registry

  Scenario: Assert keybinding is not registered
    Given the extension is activated
    And a keybinding has not been registered
    When I assert the keybinding is registered
    Then the assertion should fail with a clear error message
    And the error should indicate the keybinding is not found

  Scenario: Assert keybinding maps to correct command
    Given the extension is activated
    And a keybinding is registered for a specific command
    When I assert the keybinding is registered with the command
    Then the assertion should pass without errors
    And the keybinding should trigger the correct command

  Scenario: Provide clear error messages for failed assertions
    Given the extension is activated
    When any assertion fails
    Then the error message should clearly describe what was expected
    And the error message should clearly describe what was actually found
    And the error message should help developers debug the issue

  Scenario: Assert extension activated with timeout
    Given the extension is in the process of activating
    When I assert the extension is activated with a timeout
    Then the assertion should wait for activation to complete
    And the assertion should pass once activation finishes

  Scenario: Assert extension activation timeout
    Given the extension fails to activate within the timeout period
    When I assert the extension is activated with a timeout
    Then the assertion should fail with a timeout error
    And the error should indicate how long it waited

  Scenario: Assert command execution without errors
    Given the extension is activated
    And a command is registered
    When I execute the command and assert it completes without errors
    Then the assertion should pass if the command succeeds
    And no exceptions should be thrown

  Scenario: Assert command execution with expected error
    Given the extension is activated
    And a command is registered
    When I execute the command in an error condition
    And I assert the command handles the error appropriately
    Then the assertion should verify proper error handling occurred
