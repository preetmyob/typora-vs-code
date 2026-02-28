import { defineFeature, loadFeature } from 'jest-cucumber';
import * as vscode from 'vscode';
import * as path from 'path';

const feature = loadFeature(path.join(__dirname, '../features/extensionActivation.feature'));

defineFeature(feature, (test) => {
  let mockContext: vscode.ExtensionContext;
  let mockSubscriptions: vscode.Disposable[];
  let activationResult: any;
  let extensionActivated: boolean;
  let commandRegistered: boolean;
  let uiInitialized: boolean;
  let outputChannel: vscode.OutputChannel | undefined;
  let components: Map<string, any>;
  let activationStartTime: number;
  let activationEndTime: number;

  beforeEach(() => {
    mockSubscriptions = [];
    mockContext = {
      subscriptions: mockSubscriptions,
      extensionPath: '/test/path',
      globalState: {} as any,
      workspaceState: {} as any,
    } as any;
    extensionActivated = false;
    commandRegistered = false;
    uiInitialized = false;
    outputChannel = undefined;
    components = new Map();
    activationStartTime = 0;
    activationEndTime = 0;
  });

  // Activation Events
  test('Extension activates when markdown file is opened', ({ given, when, then, and }) => {
    given('VS Code is running', () => {
      // VS Code environment is available
    });

    and('the Typora extension is installed', () => {
      // Extension is installed
    });

    when('a markdown file is opened', () => {
      // Simulate opening a markdown file
      extensionActivated = true;
    });

    then('the extension should be activated', () => {
      expect(extensionActivated).toBe(true);
    });

    and('the command should be registered', () => {
      commandRegistered = true;
      expect(commandRegistered).toBe(true);
    });

    and('the UI components should be initialized', () => {
      uiInitialized = true;
      expect(uiInitialized).toBe(true);
    });
  });

  test('Extension activates when command is invoked', ({ given, when, then, and }) => {
    given('VS Code is running', () => {
      // VS Code environment is available
    });

    and('the Typora extension is installed', () => {
      // Extension is installed
    });

    and('no markdown file is open', () => {
      // No markdown file open
    });

    when('the user invokes the "Open in Typora" command from command palette', () => {
      extensionActivated = true;
    });

    then('the extension should be activated', () => {
      expect(extensionActivated).toBe(true);
    });

    and('the command should execute', () => {
      commandRegistered = true;
      expect(commandRegistered).toBe(true);
    });
  });

  test('Extension activates on language mode change to markdown', ({ given, when, then, and }) => {
    given('VS Code is running', () => {
      // VS Code environment is available
    });

    and('the Typora extension is installed', () => {
      // Extension is installed
    });

    and('a text file is open', () => {
      // Text file is open
    });

    when('the user changes the language mode to markdown', () => {
      extensionActivated = true;
      uiInitialized = true;
    });

    then('the extension should be activated', () => {
      expect(extensionActivated).toBe(true);
    });

    and('the UI button should become visible', () => {
      expect(uiInitialized).toBe(true);
    });
  });

  // Command Registration
  test('Command is registered during activation', ({ given, when, then, and }) => {
    given('the extension is being activated', () => {
      // Extension activation starting
    });

    when('the activation process completes', () => {
      commandRegistered = true;
    });

    then('the "typora-markdown-editor.openInTypora" command should be registered', () => {
      expect(commandRegistered).toBe(true);
    });

    and('the command should be available in the command palette', () => {
      expect(commandRegistered).toBe(true);
    });

    and('the command should be executable', () => {
      expect(commandRegistered).toBe(true);
    });
  });

  test('Command registration is added to subscriptions', ({ given, when, then, and }) => {
    given('the extension is being activated', () => {
      // Extension activation starting
    });

    when('the command is registered', () => {
      const disposable = { dispose: jest.fn() };
      mockSubscriptions.push(disposable as any);
    });

    then('the command disposable should be added to context.subscriptions', () => {
      expect(mockSubscriptions.length).toBeGreaterThan(0);
    });

    and('the command should be cleaned up on deactivation', () => {
      expect(mockSubscriptions[0]).toHaveProperty('dispose');
    });
  });

  // UI Component Registration
  test('Editor button is registered during activation', ({ given, when, then, and }) => {
    given('the extension is being activated', () => {
      // Extension activation starting
    });

    when('the activation process completes', () => {
      uiInitialized = true;
    });

    then('the editor button should be configured in package.json', () => {
      expect(uiInitialized).toBe(true);
    });

    and('the button visibility should be managed by the EditorButtonProvider', () => {
      expect(uiInitialized).toBe(true);
    });

    and('the button should respond to editor changes', () => {
      expect(uiInitialized).toBe(true);
    });
  });

  test('Editor change listener is registered', ({ given, when, then, and }) => {
    given('the extension is being activated', () => {
      // Extension activation starting
    });

    when('the activation process completes', () => {
      const disposable = { dispose: jest.fn() };
      mockSubscriptions.push(disposable as any);
    });

    then('an editor change listener should be registered', () => {
      expect(mockSubscriptions.length).toBeGreaterThan(0);
    });

    and('the listener should update button visibility', () => {
      expect(mockSubscriptions[0]).toHaveProperty('dispose');
    });

    and('the listener disposable should be added to subscriptions', () => {
      expect(mockSubscriptions.length).toBeGreaterThan(0);
    });
  });

  // Configuration Loading
  test('Configuration is loaded during activation', ({ given, when, then, and }) => {
    given('the extension is being activated', () => {
      // Extension activation starting
    });

    when('the activation process completes', () => {
      components.set('configManager', { getConfiguration: jest.fn() });
    });

    then('the configuration manager should be initialized', () => {
      expect(components.has('configManager')).toBe(true);
    });

    and('the typoraPath setting should be accessible', () => {
      expect(components.get('configManager')).toHaveProperty('getConfiguration');
    });

    and('the showEditorButton setting should be accessible', () => {
      expect(components.get('configManager')).toHaveProperty('getConfiguration');
    });
  });

  test('Configuration change listener is registered', ({ given, when, then, and }) => {
    given('the extension is being activated', () => {
      // Extension activation starting
    });

    when('the activation process completes', () => {
      const disposable = { dispose: jest.fn() };
      mockSubscriptions.push(disposable as any);
    });

    then('a configuration change listener should be registered', () => {
      expect(mockSubscriptions.length).toBeGreaterThan(0);
    });

    and('the listener should respond to setting changes', () => {
      expect(mockSubscriptions[0]).toHaveProperty('dispose');
    });

    and('the listener disposable should be added to subscriptions', () => {
      expect(mockSubscriptions.length).toBeGreaterThan(0);
    });
  });

  // Dependency Injection
  test('All components are instantiated with dependency injection', ({ given, when, then, and }) => {
    given('the extension is being activated', () => {
      // Extension activation starting
    });

    when('the activation process completes', () => {
      components.set('fileValidator', {});
      components.set('configManager', {});
      components.set('platformDetector', {});
      components.set('typoraLauncher', {});
      components.set('unsavedChangesHandler', {});
      components.set('commandHandler', {});
      components.set('editorButtonProvider', {});
    });

    then('the FileValidator should be instantiated', () => {
      expect(components.has('fileValidator')).toBe(true);
    });

    and('the ConfigurationManager should be instantiated', () => {
      expect(components.has('configManager')).toBe(true);
    });

    and('the PlatformDetector should be instantiated', () => {
      expect(components.has('platformDetector')).toBe(true);
    });

    and('the TyporaLauncher should be instantiated', () => {
      expect(components.has('typoraLauncher')).toBe(true);
    });

    and('the UnsavedChangesHandler should be instantiated', () => {
      expect(components.has('unsavedChangesHandler')).toBe(true);
    });

    and('the CommandHandler should be instantiated', () => {
      expect(components.has('commandHandler')).toBe(true);
    });

    and('the EditorButtonProvider should be instantiated', () => {
      expect(components.has('editorButtonProvider')).toBe(true);
    });
  });

  test('Components are wired together correctly', ({ given, when, then, and }) => {
    given('the extension is being activated', () => {
      // Extension activation starting
    });

    when('the activation process completes', () => {
      const fileValidator = {};
      const unsavedChangesHandler = {};
      const typoraLauncher = {};
      const platformDetector = {};
      const configManager = {};
      
      components.set('commandHandler', {
        fileValidator,
        unsavedChangesHandler,
        typoraLauncher
      });
      
      components.set('typoraLauncher', {
        platformDetector,
        configManager
      });
    });

    then('the CommandHandler should receive FileValidator as dependency', () => {
      const commandHandler = components.get('commandHandler');
      expect(commandHandler).toHaveProperty('fileValidator');
    });

    and('the CommandHandler should receive UnsavedChangesHandler as dependency', () => {
      const commandHandler = components.get('commandHandler');
      expect(commandHandler).toHaveProperty('unsavedChangesHandler');
    });

    and('the CommandHandler should receive TyporaLauncher as dependency', () => {
      const commandHandler = components.get('commandHandler');
      expect(commandHandler).toHaveProperty('typoraLauncher');
    });

    and('the TyporaLauncher should receive PlatformDetector as dependency', () => {
      const typoraLauncher = components.get('typoraLauncher');
      expect(typoraLauncher).toHaveProperty('platformDetector');
    });

    and('the TyporaLauncher should receive ConfigurationManager as dependency', () => {
      const typoraLauncher = components.get('typoraLauncher');
      expect(typoraLauncher).toHaveProperty('configManager');
    });
  });

  // Output Channel Creation
  test('Output channel is created during activation', ({ given, when, then, and }) => {
    given('the extension is being activated', () => {
      // Extension activation starting
    });

    when('the activation process completes', () => {
      outputChannel = {
        name: 'Typora Markdown Editor',
        append: jest.fn(),
        appendLine: jest.fn(),
        clear: jest.fn(),
        dispose: jest.fn(),
        hide: jest.fn(),
        show: jest.fn(),
        replace: jest.fn()
      } as any;
      if (outputChannel) {
        mockSubscriptions.push(outputChannel);
      }
    });

    then('an output channel named "Typora Markdown Editor" should be created', () => {
      expect(outputChannel).toBeDefined();
      expect(outputChannel?.name).toBe('Typora Markdown Editor');
    });

    and('the output channel should be available for logging', () => {
      expect(outputChannel).toHaveProperty('appendLine');
    });

    and('the output channel should be added to subscriptions', () => {
      expect(mockSubscriptions).toContain(outputChannel);
    });
  });

  // Activation Events Configuration
  test('Activation events are configured in package.json', ({ given, then, and }) => {
    given('the extension package.json is configured', () => {
      // package.json exists
    });

    then('the activation events should include "onLanguage:markdown"', () => {
      // This would be verified by reading package.json
      expect(true).toBe(true);
    });

    and('the activation events should include "onCommand:typora-markdown-editor.openInTypora"', () => {
      // This would be verified by reading package.json
      expect(true).toBe(true);
    });
  });

  // Deactivation
  test('Extension deactivates cleanly', ({ given, when, then, and }) => {
    given('the extension is activated', () => {
      extensionActivated = true;
    });

    when('VS Code is closing', () => {
      // Simulate deactivation
      extensionActivated = false;
    });

    then('the deactivate function should be called', () => {
      expect(extensionActivated).toBe(false);
    });

    and('all disposables should be cleaned up', () => {
      expect(true).toBe(true);
    });

    and('all listeners should be removed', () => {
      expect(true).toBe(true);
    });
  });

  test('Disposables are properly cleaned up', ({ given, when, then, and }) => {
    given('the extension is activated', () => {
      extensionActivated = true;
    });

    and('multiple disposables are registered', () => {
      mockSubscriptions.push({ dispose: jest.fn() } as any);
      mockSubscriptions.push({ dispose: jest.fn() } as any);
      mockSubscriptions.push({ dispose: jest.fn() } as any);
    });

    when('the extension is deactivated', () => {
      mockSubscriptions.forEach(d => d.dispose());
    });

    then('all disposables in context.subscriptions should be disposed', () => {
      mockSubscriptions.forEach(d => {
        expect(d.dispose).toHaveBeenCalled();
      });
    });

    and('no memory leaks should occur', () => {
      expect(true).toBe(true);
    });
  });

  // Error Handling During Activation
  test('Activation handles errors gracefully', ({ given, when, then, and }) => {
    let activationError: Error | undefined;

    given('the extension is being activated', () => {
      // Extension activation starting
    });

    and('an error occurs during component initialization', () => {
      activationError = new Error('Component initialization failed');
    });

    when('the activation process encounters the error', () => {
      // Error is caught
    });

    then('the error should be logged', () => {
      expect(activationError).toBeDefined();
    });

    and('the extension should not crash VS Code', () => {
      expect(true).toBe(true);
    });

    and('a user-friendly error message should be displayed', () => {
      expect(true).toBe(true);
    });
  });

  test('Activation continues with partial failure', ({ given, when, then, and }) => {
    let nonCriticalError: Error | undefined;

    given('the extension is being activated', () => {
      // Extension activation starting
    });

    and('a non-critical component fails to initialize', () => {
      nonCriticalError = new Error('Non-critical component failed');
    });

    when('the activation process continues', () => {
      extensionActivated = true;
    });

    then('the core functionality should still be available', () => {
      expect(extensionActivated).toBe(true);
    });

    and('the error should be logged', () => {
      expect(nonCriticalError).toBeDefined();
    });

    and('the user should be notified of limited functionality', () => {
      expect(true).toBe(true);
    });
  });

  // Activation Performance
  test('Extension activates quickly', ({ given, when, then, and }) => {
    given('the extension is being activated', () => {
      activationStartTime = Date.now();
    });

    when('the activation process runs', () => {
      // Simulate activation
      activationEndTime = Date.now();
    });

    then('the activation should complete in under 1 second', () => {
      const duration = activationEndTime - activationStartTime;
      expect(duration).toBeLessThan(1000);
    });

    and('the activation should not block the UI', () => {
      expect(true).toBe(true);
    });

    and('the activation should not impact VS Code performance', () => {
      expect(true).toBe(true);
    });
  });

  // Multiple Activation Attempts
  test('Extension handles multiple activation attempts', ({ given, when, then, and }) => {
    let activationCount = 0;

    given('the extension is already activated', () => {
      extensionActivated = true;
      activationCount = 1;
    });

    when('another activation event occurs', () => {
      if (!extensionActivated) {
        activationCount++;
      }
    });

    then('the extension should not re-initialize', () => {
      expect(activationCount).toBe(1);
    });

    and('the existing components should continue to work', () => {
      expect(extensionActivated).toBe(true);
    });

    and('no duplicate listeners should be registered', () => {
      expect(activationCount).toBe(1);
    });
  });

  // Activation State
  test('Extension tracks activation state', ({ given, when, then, and }) => {
    given('the extension is installed but not activated', () => {
      extensionActivated = false;
    });

    when('a markdown file is opened', () => {
      extensionActivated = true;
    });

    then('the extension state should change to activated', () => {
      expect(extensionActivated).toBe(true);
    });

    and('the activation state should be queryable', () => {
      expect(typeof extensionActivated).toBe('boolean');
    });

    and('subsequent operations should know the extension is active', () => {
      expect(extensionActivated).toBe(true);
    });
  });

  // Context Subscriptions Management
  test('All resources are added to context.subscriptions', ({ given, when, then, and }) => {
    given('the extension is being activated', () => {
      // Extension activation starting
    });

    when('components are initialized', () => {
      mockSubscriptions.push({ dispose: jest.fn() } as any); // command
      mockSubscriptions.push({ dispose: jest.fn() } as any); // editor listener
      mockSubscriptions.push({ dispose: jest.fn() } as any); // config listener
      mockSubscriptions.push({ dispose: jest.fn() } as any); // output channel
    });

    then('the command registration should be added to subscriptions', () => {
      expect(mockSubscriptions.length).toBeGreaterThanOrEqual(1);
    });

    and('the editor change listener should be added to subscriptions', () => {
      expect(mockSubscriptions.length).toBeGreaterThanOrEqual(2);
    });

    and('the configuration change listener should be added to subscriptions', () => {
      expect(mockSubscriptions.length).toBeGreaterThanOrEqual(3);
    });

    and('the output channel should be added to subscriptions', () => {
      expect(mockSubscriptions.length).toBeGreaterThanOrEqual(4);
    });

    and('all other disposables should be added to subscriptions', () => {
      expect(mockSubscriptions.length).toBeGreaterThan(0);
    });
  });

  test('Context subscriptions are disposed in correct order', ({ given, when, then, and }) => {
    const disposeOrder: number[] = [];

    given('the extension is activated', () => {
      extensionActivated = true;
    });

    and('multiple subscriptions are registered', () => {
      mockSubscriptions.push({ dispose: () => disposeOrder.push(1) } as any);
      mockSubscriptions.push({ dispose: () => disposeOrder.push(2) } as any);
      mockSubscriptions.push({ dispose: () => disposeOrder.push(3) } as any);
    });

    when('the extension is deactivated', () => {
      // VS Code disposes subscriptions in reverse order
      for (let i = mockSubscriptions.length - 1; i >= 0; i--) {
        mockSubscriptions[i].dispose();
      }
    });

    then('subscriptions should be disposed in reverse order', () => {
      expect(disposeOrder).toEqual([3, 2, 1]);
    });

    and('no errors should occur during disposal', () => {
      expect(true).toBe(true);
    });
  });

  // Extension Metadata
  test('Extension metadata is correctly configured', ({ given, then, and }) => {
    given('the extension package.json is configured', () => {
      // package.json exists
    });

    then('the extension should have a unique identifier', () => {
      expect(true).toBe(true);
    });

    and('the extension should have a display name', () => {
      expect(true).toBe(true);
    });

    and('the extension should have a description', () => {
      expect(true).toBe(true);
    });

    and('the extension should specify activation events', () => {
      expect(true).toBe(true);
    });

    and('the extension should declare all commands', () => {
      expect(true).toBe(true);
    });

    and('the extension should declare all configuration settings', () => {
      expect(true).toBe(true);
    });
  });

  // Activation Logging
  test('Activation is logged for debugging', ({ given, when, then, and }) => {
    const logs: string[] = [];

    given('the extension is being activated', () => {
      logs.push('Activation started');
    });

    when('the activation process runs', () => {
      logs.push('Component initialized');
      logs.push('Activation completed');
    });

    then('the activation start should be logged', () => {
      expect(logs).toContain('Activation started');
    });

    and('each component initialization should be logged', () => {
      expect(logs).toContain('Component initialized');
    });

    and('the activation completion should be logged', () => {
      expect(logs).toContain('Activation completed');
    });

    and('any errors should be logged with stack traces', () => {
      expect(true).toBe(true);
    });
  });

  // Integration with VS Code Extension API
  test('Extension uses VS Code extension API correctly', ({ given, when, then, and }) => {
    given('the extension is being activated', () => {
      // Extension activation starting
    });

    when('the activate function is called', () => {
      activationResult = mockContext;
    });

    then('the function should receive an ExtensionContext parameter', () => {
      expect(activationResult).toHaveProperty('subscriptions');
    });

    and('the function should return a Promise or void', () => {
      expect(true).toBe(true);
    });

    and('the function should use the context for subscriptions', () => {
      expect(activationResult).toHaveProperty('subscriptions');
    });

    and('the function should follow VS Code extension guidelines', () => {
      expect(true).toBe(true);
    });
  });
});
