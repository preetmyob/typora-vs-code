Feature: Extension Activation and Lifecycle Management
  As a VS Code user
  I want the Typora extension to activate properly
  So that I can use its features when working with markdown files

  # Activation Events
  Scenario: Extension activates when markdown file is opened
    Given VS Code is running
    And the Typora extension is installed
    When a markdown file is opened
    Then the extension should be activated
    And the command should be registered
    And the UI components should be initialized

  Scenario: Extension activates when command is invoked
    Given VS Code is running
    And the Typora extension is installed
    And no markdown file is open
    When the user invokes the "Open in Typora" command from command palette
    Then the extension should be activated
    And the command should execute

  Scenario: Extension activates on language mode change to markdown
    Given VS Code is running
    And the Typora extension is installed
    And a text file is open
    When the user changes the language mode to markdown
    Then the extension should be activated
    And the UI button should become visible

  # Command Registration
  Scenario: Command is registered during activation
    Given the extension is being activated
    When the activation process completes
    Then the "typora-markdown-editor.openInTypora" command should be registered
    And the command should be available in the command palette
    And the command should be executable

  Scenario: Command registration is added to subscriptions
    Given the extension is being activated
    When the command is registered
    Then the command disposable should be added to context.subscriptions
    And the command should be cleaned up on deactivation

  # UI Component Registration
  Scenario: Editor button is registered during activation
    Given the extension is being activated
    When the activation process completes
    Then the editor button should be configured in package.json
    And the button visibility should be managed by the EditorButtonProvider
    And the button should respond to editor changes

  Scenario: Editor change listener is registered
    Given the extension is being activated
    When the activation process completes
    Then an editor change listener should be registered
    And the listener should update button visibility
    And the listener disposable should be added to subscriptions

  # Configuration Loading
  Scenario: Configuration is loaded during activation
    Given the extension is being activated
    When the activation process completes
    Then the configuration manager should be initialized
    And the typoraPath setting should be accessible
    And the showEditorButton setting should be accessible

  Scenario: Configuration change listener is registered
    Given the extension is being activated
    When the activation process completes
    Then a configuration change listener should be registered
    And the listener should respond to setting changes
    And the listener disposable should be added to subscriptions

  # Dependency Injection
  Scenario: All components are instantiated with dependency injection
    Given the extension is being activated
    When the activation process completes
    Then the FileValidator should be instantiated
    And the ConfigurationManager should be instantiated
    And the PlatformDetector should be instantiated
    And the TyporaLauncher should be instantiated
    And the UnsavedChangesHandler should be instantiated
    And the CommandHandler should be instantiated
    And the EditorButtonProvider should be instantiated

  Scenario: Components are wired together correctly
    Given the extension is being activated
    When the activation process completes
    Then the CommandHandler should receive FileValidator as dependency
    And the CommandHandler should receive UnsavedChangesHandler as dependency
    And the CommandHandler should receive TyporaLauncher as dependency
    And the TyporaLauncher should receive PlatformDetector as dependency
    And the TyporaLauncher should receive ConfigurationManager as dependency

  # Output Channel Creation
  Scenario: Output channel is created during activation
    Given the extension is being activated
    When the activation process completes
    Then an output channel named "Typora Markdown Editor" should be created
    And the output channel should be available for logging
    And the output channel should be added to subscriptions

  # Activation Events Configuration
  Scenario: Activation events are configured in package.json
    Given the extension package.json is configured
    Then the activation events should include "onLanguage:markdown"
    And the activation events should include "onCommand:typora-markdown-editor.openInTypora"

  # Deactivation
  Scenario: Extension deactivates cleanly
    Given the extension is activated
    When VS Code is closing
    Then the deactivate function should be called
    And all disposables should be cleaned up
    And all listeners should be removed

  Scenario: Disposables are properly cleaned up
    Given the extension is activated
    And multiple disposables are registered
    When the extension is deactivated
    Then all disposables in context.subscriptions should be disposed
    And no memory leaks should occur

  # Error Handling During Activation
  Scenario: Activation handles errors gracefully
    Given the extension is being activated
    And an error occurs during component initialization
    When the activation process encounters the error
    Then the error should be logged
    And the extension should not crash VS Code
    And a user-friendly error message should be displayed

  Scenario: Activation continues with partial failure
    Given the extension is being activated
    And a non-critical component fails to initialize
    When the activation process continues
    Then the core functionality should still be available
    And the error should be logged
    And the user should be notified of limited functionality

  # Activation Performance
  Scenario: Extension activates quickly
    Given the extension is being activated
    When the activation process runs
    Then the activation should complete in under 1 second
    And the activation should not block the UI
    And the activation should not impact VS Code performance

  # Multiple Activation Attempts
  Scenario: Extension handles multiple activation attempts
    Given the extension is already activated
    When another activation event occurs
    Then the extension should not re-initialize
    And the existing components should continue to work
    And no duplicate listeners should be registered

  # Activation State
  Scenario: Extension tracks activation state
    Given the extension is installed but not activated
    When a markdown file is opened
    Then the extension state should change to activated
    And the activation state should be queryable
    And subsequent operations should know the extension is active

  # Context Subscriptions Management
  Scenario: All resources are added to context.subscriptions
    Given the extension is being activated
    When components are initialized
    Then the command registration should be added to subscriptions
    And the editor change listener should be added to subscriptions
    And the configuration change listener should be added to subscriptions
    And the output channel should be added to subscriptions
    And all other disposables should be added to subscriptions

  Scenario: Context subscriptions are disposed in correct order
    Given the extension is activated
    And multiple subscriptions are registered
    When the extension is deactivated
    Then subscriptions should be disposed in reverse order
    And no errors should occur during disposal

  # Extension Metadata
  Scenario: Extension metadata is correctly configured
    Given the extension package.json is configured
    Then the extension should have a unique identifier
    And the extension should have a display name
    And the extension should have a description
    And the extension should specify activation events
    And the extension should declare all commands
    And the extension should declare all configuration settings

  # Activation Logging
  Scenario: Activation is logged for debugging
    Given the extension is being activated
    When the activation process runs
    Then the activation start should be logged
    And each component initialization should be logged
    And the activation completion should be logged
    And any errors should be logged with stack traces

  # Integration with VS Code Extension API
  Scenario: Extension uses VS Code extension API correctly
    Given the extension is being activated
    When the activate function is called
    Then the function should receive an ExtensionContext parameter
    And the function should return a Promise or void
    And the function should use the context for subscriptions
    And the function should follow VS Code extension guidelines
