Feature: Typora Mock Manager
  As a test infrastructure component
  I want to mock Typora process launching
  So that integration tests can verify extension behavior without launching external applications

  Background:
    Given the Typora mock manager is initialized

  Scenario: Install mock for process spawning
    When I install the Typora mock
    Then the mock should intercept child_process.spawn calls
    And no actual Typora process should be launched

  Scenario: Verify Typora launch with correct parameters
    Given the Typora mock is installed
    When the extension attempts to launch Typora with a file path
    Then the mock should capture the launch attempt
    And the captured command should match the expected Typora executable
    And the captured arguments should include the file path

  Scenario: Track launch history
    Given the Typora mock is installed
    When the extension launches Typora multiple times
    Then the mock should record all launch attempts
    And the launch history should contain all attempts in order
    And each attempt should include command, arguments, and timestamp

  Scenario: Reset mock state between tests
    Given the Typora mock has captured previous launch attempts
    When I reset the mock
    Then the launch history should be cleared
    And the mock should be ready for new test scenarios

  Scenario: Simulate Typora launch failure
    Given the Typora mock is installed
    When I configure the mock to simulate a launch failure
    And the extension attempts to launch Typora
    Then the mock should throw the configured error
    And the extension should handle the error appropriately

  Scenario: Verify launch parameters without side effects
    Given the Typora mock is installed
    When the extension launches Typora with specific arguments
    Then the mock should capture all parameters accurately
    And no files should be modified outside the test workspace
    And no external processes should be spawned

  Scenario: Restore original behavior after tests
    Given the Typora mock is installed
    When I restore the original child_process.spawn behavior
    Then the mock should be removed
    And subsequent spawn calls should use the original implementation

  Scenario: Handle multiple mock installations gracefully
    Given the Typora mock is already installed
    When I attempt to install the mock again
    Then the mock should handle the duplicate installation
    And only one mock should be active

  Scenario: Capture platform-specific launch commands
    Given the Typora mock is installed
    And the extension is running on a specific platform
    When the extension launches Typora
    Then the mock should capture the platform-specific command
    And the command should match the expected executable for that platform

  Scenario: Verify mock prevents external file system access
    Given the Typora mock is installed
    When the extension attempts to launch Typora with a file path
    Then the mock should intercept the launch
    And no external file system operations should occur
    And the test workspace should remain isolated
