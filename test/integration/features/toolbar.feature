Feature: Editor Toolbar Button
  As a VS Code extension
  I want to display a toolbar button for markdown files
  So that users can quickly open files in Typora with a single click

  Background:
    Given VS Code is running with the extension installed
    And the extension is activated

  Scenario: Button appears in toolbar when markdown file is active
    Given the showEditorButton setting is enabled
    When I open a markdown file
    Then the Open in Typora toolbar button should be visible
    And the button should display the Typora icon
    And the button should have a tooltip "Open in Typora"

  Scenario: Button hidden when non-markdown file is active
    Given the showEditorButton setting is enabled
    When I open a JavaScript file
    Then the Open in Typora toolbar button should not be visible

  Scenario: Button hidden when showEditorButton is disabled
    Given the showEditorButton setting is disabled
    When I open a markdown file
    Then the Open in Typora toolbar button should not be visible

  Scenario: Button appears when showEditorButton is enabled
    Given the showEditorButton setting is enabled
    And a markdown file is open
    When I check the editor toolbar
    Then the Open in Typora toolbar button should be visible

  Scenario: Button visibility updates when switching from markdown to non-markdown
    Given the showEditorButton setting is enabled
    And a markdown file is open
    And the toolbar button is visible
    When I switch to a JavaScript file
    Then the Open in Typora toolbar button should not be visible

  Scenario: Button visibility updates when switching from non-markdown to markdown
    Given the showEditorButton setting is enabled
    And a JavaScript file is open
    And the toolbar button is not visible
    When I switch to a markdown file
    Then the Open in Typora toolbar button should be visible

  Scenario: Button click triggers openInTypora command
    Given the showEditorButton setting is enabled
    And a saved markdown file is open
    And the Typora mock is installed
    When I click the Open in Typora toolbar button
    Then the openInTypora command should be executed
    And Typora should be launched with the file path

  Scenario: Button respects configuration changes at runtime
    Given the showEditorButton setting is enabled
    And a markdown file is open
    And the toolbar button is visible
    When I change the showEditorButton setting to disabled
    Then the Open in Typora toolbar button should not be visible

  Scenario: Button reappears when configuration is re-enabled
    Given the showEditorButton setting is disabled
    And a markdown file is open
    And the toolbar button is not visible
    When I change the showEditorButton setting to enabled
    Then the Open in Typora toolbar button should be visible

  Scenario: Button displays correct icon
    Given the showEditorButton setting is enabled
    And a markdown file is open
    When I check the toolbar button properties
    Then the button should use the Typora icon
    And the icon should be recognizable as the Typora logo

  Scenario: Button has correct tooltip text
    Given the showEditorButton setting is enabled
    And a markdown file is open
    When I hover over the toolbar button
    Then the tooltip should display "Open in Typora"

  Scenario: Button is positioned correctly in toolbar
    Given the showEditorButton setting is enabled
    And a markdown file is open
    When I check the editor toolbar
    Then the Open in Typora button should be in the editor title menu
    And the button should be visible to the user

  Scenario: Button handles click with unsaved file
    Given the showEditorButton setting is enabled
    And a markdown file with unsaved changes is open
    And the Typora mock is installed
    When I click the Open in Typora toolbar button
    Then a save prompt should be displayed
    And the prompt should ask to save changes before opening in Typora

  Scenario: Button handles click with no active editor
    Given the showEditorButton setting is enabled
    And no file is open in the editor
    When the toolbar button state is checked
    Then the Open in Typora toolbar button should not be visible

  Scenario: Button visibility persists across file reloads
    Given the showEditorButton setting is enabled
    And a markdown file is open
    And the toolbar button is visible
    When I reload the file
    Then the Open in Typora toolbar button should still be visible

  Scenario: Button works with multiple markdown files open
    Given the showEditorButton setting is enabled
    And multiple markdown files are open
    When I switch between the markdown files
    Then the Open in Typora toolbar button should remain visible
    And clicking the button should open the active file

  Scenario: Button hidden for markdown files when configuration is disabled
    Given the showEditorButton setting is disabled
    And multiple markdown files are open
    When I switch between the markdown files
    Then the Open in Typora toolbar button should not be visible for any file

  Scenario: Button state is independent per editor
    Given the showEditorButton setting is enabled
    And a markdown file is open in editor 1
    And a JavaScript file is open in editor 2
    When I check both editors
    Then the button should be visible in editor 1
    And the button should not be visible in editor 2

  Scenario: Button click executes command only once
    Given the showEditorButton setting is enabled
    And a saved markdown file is open
    And the Typora mock is installed
    When I click the Open in Typora toolbar button
    Then the openInTypora command should be executed exactly once
    And Typora should be launched exactly once

  Scenario: Button handles rapid clicks gracefully
    Given the showEditorButton setting is enabled
    And a saved markdown file is open
    And the Typora mock is installed
    When I click the Open in Typora toolbar button rapidly 3 times
    Then the command should handle all clicks without errors
    And Typora should be launched 3 times
