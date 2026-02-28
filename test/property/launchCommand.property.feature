Feature: Launch Command Property Test
  As a developer
  I want to ensure the extension passes correct file paths to Typora
  So that any markdown file can be opened reliably regardless of trigger method

  # Property 1: Launch Command Passes Correct File Path
  # Validates: Requirements 1.1, 1.2
  # For any markdown file, when the user triggers the open-in-Typora command
  # (via button click or keyboard shortcut), the extension should launch Typora
  # with that file's path as an argument.

  Scenario: Launch command passes correct file path for any markdown file and trigger method
    Given 100+ randomly generated markdown file paths
    And various trigger methods including button click and keyboard shortcut
    When the user triggers the open-in-Typora command
    Then Typora should be launched with the exact file path as an argument
    And this property should hold for all combinations of files and trigger methods
