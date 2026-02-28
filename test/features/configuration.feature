Feature: Configuration Management
  As a developer
  I want to configure the extension's behavior
  So that I can customize it to match my workflow and system setup

  Scenario: Read typoraPath configuration setting
    Given the configuration setting "typora-markdown-editor.typoraPath" is set to "/custom/path/typora"
    When the configuration manager reads the configuration
    Then the typoraPath should be "/custom/path/typora"

  Scenario: Read default typoraPath when not configured
    Given the configuration setting "typora-markdown-editor.typoraPath" is not set
    When the configuration manager reads the configuration
    Then the typoraPath should be undefined

  Scenario: Read showEditorButton configuration setting when enabled
    Given the configuration setting "typora-markdown-editor.showEditorButton" is set to true
    When the configuration manager reads the configuration
    Then the showEditorButton should be true

  Scenario: Read showEditorButton configuration setting when disabled
    Given the configuration setting "typora-markdown-editor.showEditorButton" is set to false
    When the configuration manager reads the configuration
    Then the showEditorButton should be false

  Scenario: Read default showEditorButton when not configured
    Given the configuration setting "typora-markdown-editor.showEditorButton" is not set
    When the configuration manager reads the configuration
    Then the showEditorButton should be true

  Scenario: Configuration change listener is triggered on typoraPath change
    Given a configuration change listener is registered
    When the configuration setting "typora-markdown-editor.typoraPath" changes to "/new/path/typora"
    Then the configuration change listener should be called

  Scenario: Configuration change listener is triggered on showEditorButton change
    Given a configuration change listener is registered
    When the configuration setting "typora-markdown-editor.showEditorButton" changes to false
    Then the configuration change listener should be called

  Scenario: Custom Typora path is used instead of default locations
    Given the configuration setting "typora-markdown-editor.typoraPath" is set to "/custom/typora/path"
    And the Typora launcher is initialized
    When the launcher resolves the Typora executable path
    Then the custom path "/custom/typora/path" should be used
    And default locations should not be checked

  Scenario: Editor button is hidden when showEditorButton is disabled
    Given the configuration setting "typora-markdown-editor.showEditorButton" is set to false
    And a markdown file is active
    When the button visibility is updated
    Then the editor button should be hidden

  Scenario: Keyboard shortcut remains functional when showEditorButton is disabled
    Given the configuration setting "typora-markdown-editor.showEditorButton" is set to false
    And a markdown file is active
    When the keyboard shortcut command is invoked
    Then the command should execute successfully
    And Typora should be launched

