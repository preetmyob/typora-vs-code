Feature: Mock Installation Prevents External Launches Property
  As a property-based test
  I want to verify the mock prevents all external Typora launches
  So that integration tests never spawn actual Typora processes

  # Property 4: Mock Installation Prevents External Launches
  # Validates: Requirements 11.1
  # For any integration test that triggers the openInTypora command, 
  # the Typora mock manager should intercept the process launch, 
  # preventing actual Typora application execution while capturing 
  # the launch attempt.

  Scenario: Mock prevents external launches for any command invocation
    Given any randomly generated file path and launch configuration
    And the Typora mock is installed
    When the openInTypora command is triggered with the random configuration
    Then the mock should intercept the launch attempt
    And no actual Typora process should be spawned
    And the launch attempt should be captured in the mock history
    And this property should hold for 50+ test cases
