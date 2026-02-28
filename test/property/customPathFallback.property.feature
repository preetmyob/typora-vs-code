Feature: Custom Path Fallback Property Test
  As a developer
  I want to ensure the extension checks custom paths when defaults fail
  So that I can use Typora from non-standard installation locations

  # Property 10: Custom Path Fallback
  # Validates: Requirements 6.4
  # For any system where Typora is not found in default installation locations,
  # the extension should check the user-configurable typoraPath setting and attempt to use that path.

  Scenario: Custom path is checked when Typora is not found in default locations
    Given 100+ randomly generated custom Typora paths
    And Typora is not found in any default installation locations
    And each custom path is configured in the extension settings
    When the extension attempts to locate and launch Typora
    Then the extension should check the configured custom path
    And the extension should attempt to use the custom path for all test cases
    And the custom path should be used as a fallback when defaults fail
