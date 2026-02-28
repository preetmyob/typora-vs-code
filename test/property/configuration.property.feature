Feature: Custom Path Override Property Test
  As a developer
  I want to ensure the extension uses custom Typora paths when configured
  So that I can specify a non-standard Typora installation location

  # Property 11: Custom Path Override
  # Validates: Requirements 7.3
  # For any custom Typora path configured in settings, the extension should use that path
  # instead of searching default installation locations.

  Scenario: Custom Typora path is used instead of default locations
    Given 100+ randomly generated custom Typora paths
    And each path is configured in the extension settings
    When the extension attempts to launch Typora
    Then the extension should use the configured custom path
    And the extension should not search default installation locations
    And Typora should be launched with the custom path for all test cases
