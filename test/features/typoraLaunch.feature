Feature: Typora Launcher
  As a developer
  I want to launch Typora with markdown files
  So that I can edit them in an external editor

  Background:
    Given the Typora extension is activated

  # Requirement 1.1: Launch via button click
  Scenario: Launch Typora via editor button click
    Given a markdown file "test.md" is open in the editor
    And Typora is installed on the system
    When the user clicks the "Open in Typora" editor button
    Then Typora should be launched with the file path as an argument

  # Requirement 1.2: Launch via keyboard shortcut
  Scenario: Launch Typora via keyboard shortcut
    Given a markdown file "document.md" is open in the editor
    And Typora is installed on the system
    When the user invokes the keyboard shortcut
    Then Typora should be launched with the file path as an argument

  # Requirement 1.4: Absolute path conversion for relative paths
  Scenario: Launch Typora with absolute path from relative path
    Given a markdown file with relative path "docs/readme.md" is open
    And Typora is installed on the system
    When the user triggers the open-in-Typora command
    Then Typora should be launched with the absolute file path

  # Requirement 1.4: Absolute path conversion for workspace-relative paths
  Scenario: Launch Typora with absolute path from workspace-relative path
    Given a markdown file with workspace-relative path "./notes.md" is open
    And Typora is installed on the system
    When the user triggers the open-in-Typora command
    Then Typora should be launched with the absolute file path

  # Requirement 1.4: Already absolute paths remain unchanged
  Scenario: Launch Typora with already absolute path
    Given a markdown file with absolute path "/home/user/docs/file.md" is open
    And Typora is installed on the system
    When the user triggers the open-in-Typora command
    Then Typora should be launched with the same absolute file path

  # Requirement 6.4: Custom path fallback when Typora not in default locations
  Scenario: Launch Typora using custom path when not in default locations
    Given a markdown file "test.md" is open in the editor
    And Typora is not installed in default locations
    And a custom Typora path "/opt/typora/typora" is configured
    When the user triggers the open-in-Typora command
    Then Typora should be launched from the custom path
    And the file path should be passed as an argument

  # Requirement 7.3: Custom path override
  Scenario: Launch Typora using custom path instead of default locations
    Given a markdown file "test.md" is open in the editor
    And Typora is installed in default locations
    And a custom Typora path "/custom/typora" is configured
    When the user triggers the open-in-Typora command
    Then Typora should be launched from the custom path
    And the default locations should not be checked

  # Error case: Typora not found
  Scenario: Display error when Typora is not found
    Given a markdown file "test.md" is open in the editor
    And Typora is not installed on the system
    And no custom Typora path is configured
    When the user triggers the open-in-Typora command
    Then an error message should be displayed
    And the error message should indicate Typora is not found
    And Typora should not be launched

  # Error case: Invalid custom path
  Scenario: Display error when custom Typora path is invalid
    Given a markdown file "test.md" is open in the editor
    And a custom Typora path "/invalid/path/typora" is configured
    And the custom path does not exist
    And Typora is not installed in default locations
    When the user triggers the open-in-Typora command
    Then an error message should be displayed
    And the error message should indicate Typora is not found
    And Typora should not be launched

  # Error case: Invalid file path
  Scenario: Handle untitled document without file path
    Given an untitled markdown document is open
    When the user triggers the open-in-Typora command
    Then an information message should be displayed
    And the message should prompt the user to save the file first
    And Typora should not be launched

  # Error case: Launch process failure
  Scenario: Handle Typora launch process failure
    Given a markdown file "test.md" is open in the editor
    And Typora is installed on the system
    And the Typora process fails to start
    When the user triggers the open-in-Typora command
    Then an error message should be displayed
    And the error message should indicate launch failure
    And error details should be logged to the output channel
