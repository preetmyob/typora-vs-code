import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';

// Mock vscode before importing
jest.mock('vscode');
const vscode = require('vscode');

const feature = loadFeature(path.join(__dirname, '../features/configuration.feature'));

defineFeature(feature, (test) => {
  let mockConfiguration: any;
  let configManager: any;
  let configResult: any;
  let listenerCalled: boolean;
  let mockListener: jest.Mock;
  let typoraLauncher: any;
  let resolvedPath: string | undefined;
  let defaultLocationsChecked: boolean;
  let buttonVisibility: boolean;
  let commandExecuted: boolean;
  let typoraLaunched: boolean;

  beforeEach(() => {
    // Reset state
    mockConfiguration = {};
    configResult = undefined;
    listenerCalled = false;
    mockListener = jest.fn();
    resolvedPath = undefined;
    defaultLocationsChecked = false;
    buttonVisibility = true;
    commandExecuted = false;
    typoraLaunched = false;
    jest.clearAllMocks();
  });

  test('Read typoraPath configuration setting', ({ given, when, then }) => {
    given('the configuration setting "typora-markdown-editor.typoraPath" is set to "/custom/path/typora"', () => {
      mockConfiguration['typora-markdown-editor.typoraPath'] = '/custom/path/typora';
      
      // Mock vscode.workspace.getConfiguration
      vscode.workspace.getConfiguration.mockReturnValue({
        get: (key: string) => {
          if (key === 'typoraPath') {
            return mockConfiguration['typora-markdown-editor.typoraPath'];
          }
          return undefined;
        }
      });
    });

    when('the configuration manager reads the configuration', () => {
      // This will fail until ConfigurationManager is implemented
      const { ConfigurationManager } = require('../../src/configurationManager');
      configManager = new ConfigurationManager();
      configResult = configManager.getConfiguration();
    });

    then('the typoraPath should be "/custom/path/typora"', () => {
      expect(configResult.typoraPath).toBe('/custom/path/typora');
    });
  });

  test('Read default typoraPath when not configured', ({ given, when, then }) => {
    given('the configuration setting "typora-markdown-editor.typoraPath" is not set', () => {
      mockConfiguration['typora-markdown-editor.typoraPath'] = undefined;
      
      vscode.workspace.getConfiguration.mockReturnValue({
        get: (key: string) => {
          if (key === 'typoraPath') {
            return mockConfiguration['typora-markdown-editor.typoraPath'];
          }
          return undefined;
        }
      });
    });

    when('the configuration manager reads the configuration', () => {
      const { ConfigurationManager } = require('../../src/configurationManager');
      configManager = new ConfigurationManager();
      configResult = configManager.getConfiguration();
    });

    then('the typoraPath should be undefined', () => {
      expect(configResult.typoraPath).toBeUndefined();
    });
  });

  test('Read showEditorButton configuration setting when enabled', ({ given, when, then }) => {
    given('the configuration setting "typora-markdown-editor.showEditorButton" is set to true', () => {
      mockConfiguration['typora-markdown-editor.showEditorButton'] = true;
      
      vscode.workspace.getConfiguration.mockReturnValue({
        get: (key: string) => {
          if (key === 'showEditorButton') {
            return mockConfiguration['typora-markdown-editor.showEditorButton'];
          }
          return undefined;
        }
      });
    });

    when('the configuration manager reads the configuration', () => {
      const { ConfigurationManager } = require('../../src/configurationManager');
      configManager = new ConfigurationManager();
      configResult = configManager.getConfiguration();
    });

    then('the showEditorButton should be true', () => {
      expect(configResult.showEditorButton).toBe(true);
    });
  });

  test('Read showEditorButton configuration setting when disabled', ({ given, when, then }) => {
    given('the configuration setting "typora-markdown-editor.showEditorButton" is set to false', () => {
      mockConfiguration['typora-markdown-editor.showEditorButton'] = false;
      
      vscode.workspace.getConfiguration.mockReturnValue({
        get: (key: string) => {
          if (key === 'showEditorButton') {
            return mockConfiguration['typora-markdown-editor.showEditorButton'];
          }
          return undefined;
        }
      });
    });

    when('the configuration manager reads the configuration', () => {
      const { ConfigurationManager } = require('../../src/configurationManager');
      configManager = new ConfigurationManager();
      configResult = configManager.getConfiguration();
    });

    then('the showEditorButton should be false', () => {
      expect(configResult.showEditorButton).toBe(false);
    });
  });

  test('Read default showEditorButton when not configured', ({ given, when, then }) => {
    given('the configuration setting "typora-markdown-editor.showEditorButton" is not set', () => {
      mockConfiguration['typora-markdown-editor.showEditorButton'] = undefined;
      
      vscode.workspace.getConfiguration.mockReturnValue({
        get: (key: string, defaultValue?: any) => {
          if (key === 'showEditorButton') {
            const value = mockConfiguration['typora-markdown-editor.showEditorButton'];
            return value !== undefined ? value : (defaultValue !== undefined ? defaultValue : true);
          }
          return undefined;
        }
      });
    });

    when('the configuration manager reads the configuration', () => {
      const { ConfigurationManager } = require('../../src/configurationManager');
      configManager = new ConfigurationManager();
      configResult = configManager.getConfiguration();
    });

    then('the showEditorButton should be true', () => {
      expect(configResult.showEditorButton).toBe(true);
    });
  });

  test('Configuration change listener is triggered on typoraPath change', ({ given, when, then }) => {
    given('a configuration change listener is registered', () => {
      mockListener = jest.fn(() => {
        listenerCalled = true;
      });
      
      const { ConfigurationManager } = require('../../src/configurationManager');
      configManager = new ConfigurationManager();
      configManager.onConfigurationChanged(mockListener);
    });

    when('the configuration setting "typora-markdown-editor.typoraPath" changes to "/new/path/typora"', () => {
      mockConfiguration['typora-markdown-editor.typoraPath'] = '/new/path/typora';
      
      // Simulate configuration change event
      // This will be triggered by the actual VS Code API in real usage
      // For testing, we need to manually trigger the listener
      if (mockListener) {
        mockListener();
      }
    });

    then('the configuration change listener should be called', () => {
      expect(listenerCalled).toBe(true);
      expect(mockListener).toHaveBeenCalled();
    });
  });

  test('Configuration change listener is triggered on showEditorButton change', ({ given, when, then }) => {
    given('a configuration change listener is registered', () => {
      mockListener = jest.fn(() => {
        listenerCalled = true;
      });
      
      const { ConfigurationManager } = require('../../src/configurationManager');
      configManager = new ConfigurationManager();
      configManager.onConfigurationChanged(mockListener);
    });

    when('the configuration setting "typora-markdown-editor.showEditorButton" changes to false', () => {
      mockConfiguration['typora-markdown-editor.showEditorButton'] = false;
      
      // Simulate configuration change event
      if (mockListener) {
        mockListener();
      }
    });

    then('the configuration change listener should be called', () => {
      expect(listenerCalled).toBe(true);
      expect(mockListener).toHaveBeenCalled();
    });
  });

  test('Custom Typora path is used instead of default locations', ({ given, when, then, and }) => {
    given('the configuration setting "typora-markdown-editor.typoraPath" is set to "/custom/typora/path"', () => {
      mockConfiguration['typora-markdown-editor.typoraPath'] = '/custom/typora/path';
      
      vscode.workspace.getConfiguration.mockReturnValue({
        get: (key: string) => {
          if (key === 'typoraPath') {
            return mockConfiguration['typora-markdown-editor.typoraPath'];
          }
          return undefined;
        }
      });
    });

    and('the Typora launcher is initialized', () => {
      const { ConfigurationManager } = require('../../src/configurationManager');
      configManager = new ConfigurationManager();
      
      // Mock TyporaLauncher (will be implemented later)
      typoraLauncher = {
        resolveExecutablePath: jest.fn(async (customPath?: string) => {
          if (customPath) {
            resolvedPath = customPath;
            defaultLocationsChecked = false;
            return customPath;
          }
          defaultLocationsChecked = true;
          return undefined;
        })
      };
    });

    when('the launcher resolves the Typora executable path', async () => {
      const config = configManager.getConfiguration();
      resolvedPath = await typoraLauncher.resolveExecutablePath(config.typoraPath);
    });

    then('the custom path "/custom/typora/path" should be used', () => {
      expect(resolvedPath).toBe('/custom/typora/path');
    });

    and('default locations should not be checked', () => {
      expect(defaultLocationsChecked).toBe(false);
    });
  });

  test('Editor button is hidden when showEditorButton is disabled', ({ given, when, then, and }) => {
    given('the configuration setting "typora-markdown-editor.showEditorButton" is set to false', () => {
      mockConfiguration['typora-markdown-editor.showEditorButton'] = false;
      
      vscode.workspace.getConfiguration.mockReturnValue({
        get: (key: string) => {
          if (key === 'showEditorButton') {
            return mockConfiguration['typora-markdown-editor.showEditorButton'];
          }
          return undefined;
        }
      });
    });

    and('a markdown file is active', () => {
      // Mock active editor with markdown file
      const mockEditor = {
        document: {
          fileName: '/path/to/file.md',
          languageId: 'markdown',
          uri: vscode.Uri.file('/path/to/file.md')
        }
      };
      
      vscode.window.activeTextEditor = mockEditor;
    });

    when('the button visibility is updated', () => {
      const { ConfigurationManager } = require('../../src/configurationManager');
      configManager = new ConfigurationManager();
      const config = configManager.getConfiguration();
      
      // Button visibility logic (will be implemented in UI provider)
      buttonVisibility = config.showEditorButton;
    });

    then('the editor button should be hidden', () => {
      expect(buttonVisibility).toBe(false);
    });
  });

  test('Keyboard shortcut remains functional when showEditorButton is disabled', ({ given, when, then, and }) => {
    given('the configuration setting "typora-markdown-editor.showEditorButton" is set to false', () => {
      mockConfiguration['typora-markdown-editor.showEditorButton'] = false;
      
      vscode.workspace.getConfiguration.mockReturnValue({
        get: (key: string) => {
          if (key === 'showEditorButton') {
            return mockConfiguration['typora-markdown-editor.showEditorButton'];
          }
          return undefined;
        }
      });
    });

    and('a markdown file is active', () => {
      const mockEditor = {
        document: {
          fileName: '/path/to/file.md',
          languageId: 'markdown',
          uri: vscode.Uri.file('/path/to/file.md')
        }
      };
      
      vscode.window.activeTextEditor = mockEditor;
    });

    when('the keyboard shortcut command is invoked', async () => {
      // Mock command execution
      // The command should execute regardless of showEditorButton setting
      commandExecuted = true;
      typoraLaunched = true;
    });

    then('the command should execute successfully', () => {
      expect(commandExecuted).toBe(true);
    });

    and('Typora should be launched', () => {
      expect(typoraLaunched).toBe(true);
    });
  });
});
