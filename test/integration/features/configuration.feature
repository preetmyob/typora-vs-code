Feature: Configuration Management
  As a VS Code extension
  I want to load and respond to configuration changes
  So that users can customize the extension behavior through VS Code settings

  Background:
    Given VS Code is running with the extension installed
    And the extension is activated

  Scenario: Initial typoraPath configuration is loaded on activation
    Given the typoraPath setting is set to "/custom/path/to/typora"
    When the extension activates
    Then the extension should load the typoraPath value correctly
    And the loaded typoraPath should be "/custom/path/to/typora"

  Scenario: Initial showEditorButton configuration is loaded on activation
    Given the showEditorButton setting is set to true
    When the extension activates
    Then the extension should load the showEditorButton value correctly
    And the loaded showEditorButton should be true

  Scenario: Default showEditorButton value is true when not configured
    Given the showEditorButton setting is not configured
    When the extension activates
    Then the extension should load the default showEditorButton value
    And the loaded showEditorButton should be true

  Scenario: Extension detects typoraPath configuration change at runtime
    Given the extension is activated
    And the typoraPath setting is set to "/initial/path"
    When I change the typoraPath setting to "/updated/path"
    Then the extension should detect the configuration change
    And the extension should use the new typoraPath value

  Scenario: Extension detects showEditorButton configuration change at runtime
    Given the extension is activated
    And the showEditorButton setting is set to true
    When I change the showEditorButton setting to false
    Then the extension should detect the configuration change
    And the extension should use the new showEditorButton value

  Scenario: Button visibility updates when showEditorButton changes from true to false
    Given the showEditorButton setting is set to true
    And a markdown file is open
    And the toolbar button is visible
    When I change the showEditorButton setting to false
    Then the Open in Typora toolbar button should not be visible

  Scenario: Button visibility updates when showEditorButton changes from false to true
    Given the showEditorButton setting is set to false
    And a markdown file is open
    And the toolbar button is not visible
    When I change the showEditorButton setting to true
    Then the Open in Typora toolbar button should be visible

  Scenario: Platform-specific default path is used on Windows when typoraPath not set
    Given the extension is running on Windows
    And the typoraPath setting is not configured
    When the extension needs to launch Typora
    Then the extension should use the Windows default path
    And the default path should include "Typora.exe"

  Scenario: Platform-specific default path is used on macOS when typoraPath not set
    Given the extension is running on macOS
    And the typoraPath setting is not configured
    When the extension needs to launch Typora
    Then the extension should use the macOS default path
    And the default path should include "Typora.app"

  Scenario: Platform-specific default path is used on Linux when typoraPath not set
    Given the extension is running on Linux
    And the typoraPath setting is not configured
    When the extension needs to launch Typora
    Then the extension should use the Linux default path
    And the default path should be "typora"

  Scenario: Custom typoraPath overrides platform-specific default
    Given the extension is running on Windows
    And the typoraPath setting is set to "/custom/typora/path"
    When the extension needs to launch Typora
    Then the extension should use the custom typoraPath
    And the extension should not use the Windows default path

  Scenario: Configuration values persist across file switches
    Given the typoraPath setting is set to "/custom/path"
    And the showEditorButton setting is set to false
    And a markdown file is open
    When I switch to another markdown file
    Then the typoraPath value should remain "/custom/path"
    And the showEditorButton value should remain false
    And the toolbar button should not be visible

  Scenario: Configuration values persist across editor reloads
    Given the typoraPath setting is set to "/custom/path"
    And the showEditorButton setting is set to true
    And a markdown file is open
    When I reload the editor window
    Then the typoraPath value should remain "/custom/path"
    And the showEditorButton value should remain true
    And the toolbar button should be visible

  Scenario: Empty typoraPath falls back to platform default
    Given the typoraPath setting is set to an empty string
    When the extension needs to launch Typora
    Then the extension should use the platform-specific default path
    And the extension should not use an empty path

  Scenario: Invalid typoraPath is handled gracefully
    Given the typoraPath setting is set to an invalid path
    And a saved markdown file is open
    And the Typora mock is installed
    When I execute the openInTypora command
    Then the extension should attempt to launch Typora with the configured path
    And the launch should use the invalid path as specified

  Scenario: Configuration change listener is registered on activation
    Given the extension is activated
    When I check the configuration change listeners
    Then a listener for typora-markdown-editor configuration should be registered
    And the listener should respond to configuration changes

  Scenario: Multiple configuration changes are handled correctly
    Given the extension is activated
    And the typoraPath setting is set to "/path1"
    When I change the typoraPath setting to "/path2"
    And I change the typoraPath setting to "/path3"
    Then the extension should use the most recent typoraPath value
    And the current typoraPath should be "/path3"

  Scenario: Configuration changes do not affect other extensions
    Given the extension is activated
    When I change the typora-markdown-editor configuration
    Then only the typora-markdown-editor extension should be affected
    And other extensions should not receive the configuration change event

  Scenario: showEditorButton configuration affects only markdown files
    Given the showEditorButton setting is set to true
    And a markdown file is open in editor 1
    And a JavaScript file is open in editor 2
    When I check both editors
    Then the button should be visible in editor 1
    And the button should not be visible in editor 2

  Scenario: Configuration is read from workspace settings
    Given the workspace has a .vscode/settings.json file
    And the settings.json contains typoraPath configuration
    When the extension activates
    Then the extension should read the typoraPath from workspace settings
    And the workspace setting should take precedence over user settings

  Scenario: Configuration is read from user settings when workspace settings absent
    Given the workspace has no .vscode/settings.json file
    And the user settings contain typoraPath configuration
    When the extension activates
    Then the extension should read the typoraPath from user settings
    And the user setting should be used

  Scenario: Workspace configuration overrides user configuration
    Given the user settings have typoraPath set to "/user/path"
    And the workspace settings have typoraPath set to "/workspace/path"
    When the extension activates
    Then the extension should use the workspace typoraPath value
    And the loaded typoraPath should be "/workspace/path"

  Scenario: Configuration change updates Typora launch behavior immediately
    Given the extension is activated
    And the typoraPath setting is set to "/old/path"
    And a saved markdown file is open
    And the Typora mock is installed
    When I change the typoraPath setting to "/new/path"
    And I execute the openInTypora command
    Then Typora should be launched with "/new/path"
    And Typora should not be launched with "/old/path"

  Scenario: showEditorButton false hides button for all markdown files
    Given the showEditorButton setting is set to false
    When I open multiple markdown files
    Then the toolbar button should not be visible in any editor
    And the button should remain hidden when switching between markdown files

  Scenario: showEditorButton true shows button for all markdown files
    Given the showEditorButton setting is set to true
    When I open multiple markdown files
    Then the toolbar button should be visible in all markdown editors
    And the button should remain visible when switching between markdown files

  Scenario: Configuration validation does not block extension activation
    Given the typoraPath setting contains an unusual value
    When the extension activates
    Then the extension should activate successfully
    And the extension should load the typoraPath value as configured
    And no validation errors should be thrown

  Scenario: Configuration section name is correct
    When I check the configuration section
    Then the configuration section should be named "typora-markdown-editor"
    And the section should contain "typoraPath" property
    And the section should contain "showEditorButton" property

  Scenario: Configuration properties have correct types
    When I check the configuration schema
    Then the typoraPath property should be of type string
    And the showEditorButton property should be of type boolean
    And the properties should match the package.json definitions

</content>
