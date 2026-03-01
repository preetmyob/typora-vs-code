Feature: Test Workspace Manager
  As a test infrastructure component
  I want to manage temporary test workspaces
  So that integration tests can run in isolation with clean state

  Background:
    Given the test workspace manager is initialized

  Scenario: Create workspace with fixture files
    Given I have a list of workspace files to create
    When I create a workspace with those files
    Then the workspace should be created successfully
    And all specified files should exist in the workspace

  Scenario: Open file in VS Code editor
    Given a workspace has been created
    And a file exists in the workspace
    When I open the file in the editor
    Then the file should be opened in VS Code
    And the editor should show the file content

  Scenario: Clean up workspace after tests
    Given a workspace has been created with test files
    When I clean up the workspace
    Then all temporary test files should be removed
    And the workspace should be in a clean state

  Scenario: Get fixture file path
    Given the fixtures directory exists
    When I request the path for a fixture file
    Then the correct absolute path should be returned
    And the path should point to the fixtures directory

  Scenario: Create workspace with multiple files
    Given I have multiple files with different content
    When I create a workspace with all files
    Then all files should be created successfully
    And each file should contain its specified content

  Scenario: Handle workspace creation failure gracefully
    Given invalid workspace configuration
    When I attempt to create a workspace
    Then the creation should fail with a clear error message

  Scenario: Ensure workspace isolation between tests
    Given a workspace was created in a previous test
    When I create a new workspace for the current test
    Then the new workspace should not contain files from the previous test
    And the workspace should start with a clean state
