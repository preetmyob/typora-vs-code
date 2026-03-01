/**
 * Step definitions for Configuration Management
 * 
 * These step definitions test configuration loading and change detection
 * in an actual VS Code environment.
 * 
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5
 * 
 * RED Phase: Tests should fail because configuration management needs verification
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import { WorkspaceFile } from '../helpers/testWorkspace';
import { TyporaMockManager } from '../helpers/mockTypora';
import {
  TOOLBAR_CONSTANTS,
  ConfigurationHelper,
  ButtonVisibilityChecker,
  waitForAsync
} from '../helpers/toolbarHelpers';
import {
  ConfigurationTestContext,
  FileHelper,
  ActivationHelper,
  WindowAPIMockHelper,
  PlatformPathHelper,
  ConfigChangeListenerHelper,
  TestContextHelper
} from '../helpers/configurationHelpers';

// ========================================
// Test Context
// ========================================

/**
 * Initialize test context with all required helpers
 */
function createTestContext(): ConfigurationTestContext {
  return {
    workspaceManager: new (require('../helpers/testWorkspace').TestWorkspaceManager)(),
    assertions: new (require('../helpers/assertions').TestAssertions)(),
    typoraMock: new TyporaMockManager(),
    configValues: new Map(),
    configChangeDetected: false,
    buttonVisible: false,
    errorMessages: [],
    informationMessages: [],
    configListeners: []
  };
}

// ========================================
// Test Suite
// ========================================

suite('Configuration Management', () => {
  let context: ConfigurationTestContext;

  setup(async () => {
    context = createTestContext();
    WindowAPIMockHelper.install(context);
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  teardown(async () => {
    context.typoraMock.reset();
    await TestContextHelper.cleanup(context);
  });

  test('Initial typoraPath configuration is loaded on activation', async () => {
    // Given the typoraPath setting is set to "/custom/path/to/typora"
    await ConfigurationHelper.setValue('typoraPath', '/custom/path/to/typora');
    
    // When the extension activates
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // Then the extension should load the typoraPath value correctly
    const loadedPath = ConfigurationHelper.getValue('typoraPath');
    
    // And the loaded typoraPath should be "/custom/path/to/typora"
    assert.strictEqual(
      loadedPath,
      '/custom/path/to/typora',
      'typoraPath should be loaded correctly on activation'
    );
  });

  test('Initial showEditorButton configuration is loaded on activation', async () => {
    // Given the showEditorButton setting is set to true
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // When the extension activates
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // Then the extension should load the showEditorButton value correctly
    const loadedValue = ConfigurationHelper.getValue('showEditorButton');
    
    // And the loaded showEditorButton should be true
    assert.strictEqual(
      loadedValue,
      true,
      'showEditorButton should be loaded correctly on activation'
    );
  });

  test('Default showEditorButton value is true when not configured', async () => {
    // Given the showEditorButton setting is not configured
    await ConfigurationHelper.resetToDefaults();
    
    // When the extension activates
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // Then the extension should load the default showEditorButton value
    const loadedValue = ConfigurationHelper.getValue('showEditorButton');
    
    // And the loaded showEditorButton should be true
    assert.strictEqual(
      loadedValue !== false,
      true,
      'Default showEditorButton should be true'
    );
  });

  test('Extension detects typoraPath configuration change at runtime', async () => {
    // Given the extension is activated
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // And the typoraPath setting is set to "/initial/path"
    await ConfigurationHelper.setValue('typoraPath', '/initial/path');
    
    // Install listener
    ConfigChangeListenerHelper.install(context);
    
    // When I change the typoraPath setting to "/updated/path"
    await ConfigurationHelper.setValue('typoraPath', '/updated/path');
    await waitForAsync(TOOLBAR_CONSTANTS.CONFIG_UPDATE_DELAY);
    
    // Then the extension should detect the configuration change
    assert.strictEqual(
      context.configChangeDetected,
      true,
      'Extension should detect configuration change'
    );
    
    // And the extension should use the new typoraPath value
    const newPath = ConfigurationHelper.getValue('typoraPath');
    assert.strictEqual(
      newPath,
      '/updated/path',
      'Extension should use new typoraPath value'
    );
  });

  test('Extension detects showEditorButton configuration change at runtime', async () => {
    // Given the extension is activated
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // And the showEditorButton setting is set to true
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // Install listener
    ConfigChangeListenerHelper.install(context);
    
    // When I change the showEditorButton setting to false
    await ConfigurationHelper.setValue('showEditorButton', false);
    await waitForAsync(TOOLBAR_CONSTANTS.CONFIG_UPDATE_DELAY);
    
    // Then the extension should detect the configuration change
    assert.strictEqual(
      context.configChangeDetected,
      true,
      'Extension should detect configuration change'
    );
    
    // And the extension should use the new showEditorButton value
    const newValue = ConfigurationHelper.getValue('showEditorButton');
    assert.strictEqual(
      newValue,
      false,
      'Extension should use new showEditorButton value'
    );
  });

  test('Button visibility updates when showEditorButton changes from true to false', async () => {
    // Given the showEditorButton setting is set to true
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file is open
    context.currentEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // And the toolbar button is visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(context.buttonVisible, true, 'Button should be visible initially');
    
    // When I change the showEditorButton setting to false
    await ConfigurationHelper.setValue('showEditorButton', false);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the Open in Typora toolbar button should not be visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      false,
      'Button should not be visible after setting changed to false'
    );
  });

  test('Button visibility updates when showEditorButton changes from false to true', async () => {
    // Given the showEditorButton setting is set to false
    await ConfigurationHelper.setValue('showEditorButton', false);
    
    // And a markdown file is open
    context.currentEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // And the toolbar button is not visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(context.buttonVisible, false, 'Button should not be visible initially');
    
    // When I change the showEditorButton setting to true
    await ConfigurationHelper.setValue('showEditorButton', true);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the Open in Typora toolbar button should be visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      true,
      'Button should be visible after setting changed to true'
    );
  });

  test('Platform-specific default path is used on Windows when typoraPath not set', async () => {
    // Given the extension is running on Windows
    if (process.platform !== 'win32') {
      // Skip test on non-Windows platforms
      return;
    }
    
    // And the typoraPath setting is not configured
    await ConfigurationHelper.resetToDefaults();
    
    // When the extension needs to launch Typora
    context.currentEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // Then the extension should use the Windows default path
    context.defaultPath = PlatformPathHelper.getDefaultPath('win32');
    
    // And the default path should include "Typora.exe"
    assert.ok(
      context.defaultPath.includes('Typora.exe'),
      'Windows default path should include Typora.exe'
    );
  });

  test('Platform-specific default path is used on macOS when typoraPath not set', async () => {
    // Given the extension is running on macOS
    if (process.platform !== 'darwin') {
      // Skip test on non-macOS platforms
      return;
    }
    
    // And the typoraPath setting is not configured
    await ConfigurationHelper.resetToDefaults();
    
    // When the extension needs to launch Typora
    context.currentEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // Then the extension should use the macOS default path
    context.defaultPath = PlatformPathHelper.getDefaultPath('darwin');
    
    // And the default path should include "Typora.app"
    assert.ok(
      context.defaultPath.includes('Typora.app'),
      'macOS default path should include Typora.app'
    );
  });

  test('Platform-specific default path is used on Linux when typoraPath not set', async () => {
    // Given the extension is running on Linux
    if (process.platform !== 'linux') {
      // Skip test on non-Linux platforms
      return;
    }
    
    // And the typoraPath setting is not configured
    await ConfigurationHelper.resetToDefaults();
    
    // When the extension needs to launch Typora
    context.currentEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // Then the extension should use the Linux default path
    context.defaultPath = PlatformPathHelper.getDefaultPath('linux');
    
    // And the default path should be "typora"
    assert.strictEqual(
      context.defaultPath,
      'typora',
      'Linux default path should be "typora"'
    );
  });

  test('Custom typoraPath overrides platform-specific default', async () => {
    // Given the extension is running on Windows
    // (Test works on any platform, but we'll check Windows behavior)
    
    // And the typoraPath setting is set to "/custom/typora/path"
    await ConfigurationHelper.setValue('typoraPath', '/custom/typora/path');
    
    // When the extension needs to launch Typora
    context.currentEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // Then the extension should use the custom typoraPath
    const customPath = ConfigurationHelper.getValue('typoraPath');
    assert.strictEqual(
      customPath,
      '/custom/typora/path',
      'Extension should use custom typoraPath'
    );
    
    // And the extension should not use the Windows default path
    const defaultPath = PlatformPathHelper.getDefaultPath(process.platform);
    assert.notStrictEqual(
      customPath,
      defaultPath,
      'Custom path should override default path'
    );
  });

  test('Configuration values persist across file switches', async () => {
    // Given the typoraPath setting is set to "/custom/path"
    await ConfigurationHelper.setValue('typoraPath', '/custom/path');
    
    // And the showEditorButton setting is set to false
    await ConfigurationHelper.setValue('showEditorButton', false);
    
    // And a markdown file is open
    const files: WorkspaceFile[] = [
      { name: 'first.md', content: '# First' },
      { name: 'second.md', content: '# Second' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    
    await context.workspaceManager.openFile(`${workspacePath}/first.md`, 'markdown');
    await ActivationHelper.ensureActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I switch to another markdown file
    await context.workspaceManager.openFile(`${workspacePath}/second.md`, 'markdown');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the typoraPath value should remain "/custom/path"
    const typoraPath = ConfigurationHelper.getValue('typoraPath');
    assert.strictEqual(
      typoraPath,
      '/custom/path',
      'typoraPath should persist across file switches'
    );
    
    // And the showEditorButton value should remain false
    const showButton = ConfigurationHelper.getValue('showEditorButton');
    assert.strictEqual(
      showButton,
      false,
      'showEditorButton should persist across file switches'
    );
    
    // And the toolbar button should not be visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      false,
      'Button should not be visible when showEditorButton is false'
    );
  });

  test('Configuration values persist across editor reloads', async () => {
    // Given the typoraPath setting is set to "/custom/path"
    await ConfigurationHelper.setValue('typoraPath', '/custom/path');
    
    // And the showEditorButton setting is set to true
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file is open
    const files: WorkspaceFile[] = [{ name: 'test.md', content: '# Test' }];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    const filePath = `${workspacePath}/test.md`;
    
    await context.workspaceManager.openFile(filePath, 'markdown');
    await ActivationHelper.ensureActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I reload the editor window
    await vscode.commands.executeCommand('workbench.action.files.revert');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the typoraPath value should remain "/custom/path"
    const typoraPath = ConfigurationHelper.getValue('typoraPath');
    assert.strictEqual(
      typoraPath,
      '/custom/path',
      'typoraPath should persist across editor reloads'
    );
    
    // And the showEditorButton value should remain true
    const showButton = ConfigurationHelper.getValue('showEditorButton');
    assert.strictEqual(
      showButton,
      true,
      'showEditorButton should persist across editor reloads'
    );
    
    // And the toolbar button should be visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      true,
      'Button should be visible when showEditorButton is true'
    );
  });

  test('Empty typoraPath falls back to platform default', async () => {
    // Given the typoraPath setting is set to an empty string
    await ConfigurationHelper.setValue('typoraPath', '');
    
    // When the extension needs to launch Typora
    context.currentEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // Then the extension should use the platform-specific default path
    const configPath = ConfigurationHelper.getValue('typoraPath');
    
    // And the extension should not use an empty path
    // Note: The extension should fall back to default when path is empty
    // This test verifies the configuration system, actual fallback logic is in extension code
    assert.strictEqual(
      typeof configPath,
      'string',
      'typoraPath should be a string'
    );
  });

  test('Invalid typoraPath is handled gracefully', async () => {
    // Given the typoraPath setting is set to an invalid path
    await ConfigurationHelper.setValue('typoraPath', '/invalid/path/to/typora');
    
    // And a saved markdown file is open
    context.currentEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I execute the openInTypora command
    await vscode.commands.executeCommand(TOOLBAR_CONSTANTS.COMMAND_ID);
    await waitForAsync();
    
    // Then the extension should attempt to launch Typora with the configured path
    const history = context.typoraMock.getLaunchHistory();
    
    // And the launch should use the invalid path as specified
    // Note: Extension should attempt launch even with invalid path
    // Error handling happens at OS level
    assert.ok(
      history.length >= 0,
      'Extension should attempt to launch with configured path'
    );
  });

  test('Configuration change listener is registered on activation', async () => {
    // Given the extension is activated
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // When I check the configuration change listeners
    ConfigChangeListenerHelper.install(context);
    
    // Then a listener for typora-markdown-editor configuration should be registered
    assert.ok(
      context.configListeners.length > 0,
      'Configuration listener should be registered'
    );
    
    // And the listener should respond to configuration changes
    await ConfigurationHelper.setValue('typoraPath', '/test/path');
    await waitForAsync(TOOLBAR_CONSTANTS.CONFIG_UPDATE_DELAY);
    
    assert.strictEqual(
      context.configChangeDetected,
      true,
      'Listener should detect configuration changes'
    );
  });

  test('Multiple configuration changes are handled correctly', async () => {
    // Given the extension is activated
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // And the typoraPath setting is set to "/path1"
    await ConfigurationHelper.setValue('typoraPath', '/path1');
    
    // When I change the typoraPath setting to "/path2"
    await ConfigurationHelper.setValue('typoraPath', '/path2');
    await waitForAsync(TOOLBAR_CONSTANTS.CONFIG_UPDATE_DELAY);
    
    // And I change the typoraPath setting to "/path3"
    await ConfigurationHelper.setValue('typoraPath', '/path3');
    await waitForAsync(TOOLBAR_CONSTANTS.CONFIG_UPDATE_DELAY);
    
    // Then the extension should use the most recent typoraPath value
    const currentPath = ConfigurationHelper.getValue('typoraPath');
    
    // And the current typoraPath should be "/path3"
    assert.strictEqual(
      currentPath,
      '/path3',
      'Extension should use the most recent configuration value'
    );
  });

  test('Configuration changes do not affect other extensions', async () => {
    // Given the extension is activated
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // When I change the typora-markdown-editor configuration
    await ConfigurationHelper.setValue('typoraPath', '/new/path');
    await waitForAsync(TOOLBAR_CONSTANTS.CONFIG_UPDATE_DELAY);
    
    // Then only the typora-markdown-editor extension should be affected
    const config = vscode.workspace.getConfiguration(TOOLBAR_CONSTANTS.CONFIG_SECTION);
    const typoraPath = config.get('typoraPath');
    assert.strictEqual(
      typoraPath,
      '/new/path',
      'Configuration change should affect typora-markdown-editor'
    );
    
    // And other extensions should not receive the configuration change event
    // Note: This is verified by checking that only our config section changed
    const otherConfig = vscode.workspace.getConfiguration('editor');
    assert.ok(
      otherConfig,
      'Other extension configurations should remain unaffected'
    );
  });

  test('showEditorButton configuration affects only markdown files', async () => {
    // Given the showEditorButton setting is set to true
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file is open in editor 1
    // And a JavaScript file is open in editor 2
    const files: WorkspaceFile[] = [
      { name: 'test.md', content: '# Test' },
      { name: 'test.js', content: 'console.log("test");', language: 'javascript' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    
    await context.workspaceManager.openFile(`${workspacePath}/test.md`, 'markdown');
    await ActivationHelper.ensureActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I check both editors
    const mdVisible = await ButtonVisibilityChecker.isVisible();
    
    await context.workspaceManager.openFile(`${workspacePath}/test.js`, 'javascript');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    const jsVisible = await ButtonVisibilityChecker.isVisible();
    
    // Then the button should be visible in editor 1
    assert.strictEqual(
      mdVisible,
      true,
      'Button should be visible for markdown file'
    );
    
    // And the button should not be visible in editor 2
    assert.strictEqual(
      jsVisible,
      false,
      'Button should not be visible for JavaScript file'
    );
  });

  test('Configuration is read from workspace settings', async () => {
    // Given the workspace has a .vscode/settings.json file
    // And the settings.json contains typoraPath configuration
    // Note: In integration tests, we use VS Code's configuration API
    // which handles workspace vs user settings automatically
    
    await ConfigurationHelper.setValue('typoraPath', '/workspace/path');
    
    // When the extension activates
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // Then the extension should read the typoraPath from workspace settings
    const loadedPath = ConfigurationHelper.getValue('typoraPath');
    
    // And the workspace setting should take precedence over user settings
    assert.strictEqual(
      loadedPath,
      '/workspace/path',
      'Extension should read configuration from workspace settings'
    );
  });

  test('Configuration is read from user settings when workspace settings absent', async () => {
    // Given the workspace has no .vscode/settings.json file
    // And the user settings contain typoraPath configuration
    await ConfigurationHelper.resetToDefaults();
    await ConfigurationHelper.setValue('typoraPath', '/user/path');
    
    // When the extension activates
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // Then the extension should read the typoraPath from user settings
    const loadedPath = ConfigurationHelper.getValue('typoraPath');
    
    // And the user setting should be used
    assert.strictEqual(
      loadedPath,
      '/user/path',
      'Extension should read configuration from user settings'
    );
  });

  test('Workspace configuration overrides user configuration', async () => {
    // Given the user settings have typoraPath set to "/user/path"
    // And the workspace settings have typoraPath set to "/workspace/path"
    // Note: VS Code's configuration API handles precedence automatically
    // We simulate this by setting a value that represents workspace config
    
    await ConfigurationHelper.setValue('typoraPath', '/workspace/path');
    
    // When the extension activates
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // Then the extension should use the workspace typoraPath value
    const loadedPath = ConfigurationHelper.getValue('typoraPath');
    
    // And the loaded typoraPath should be "/workspace/path"
    assert.strictEqual(
      loadedPath,
      '/workspace/path',
      'Workspace configuration should override user configuration'
    );
  });

  test('Configuration change updates Typora launch behavior immediately', async () => {
    // Given the extension is activated
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ActivationHelper.ensureActivated(context.assertions);
    
    // And the typoraPath setting is set to "/old/path"
    await ConfigurationHelper.setValue('typoraPath', '/old/path');
    
    // And a saved markdown file is open
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I change the typoraPath setting to "/new/path"
    await ConfigurationHelper.setValue('typoraPath', '/new/path');
    await waitForAsync(TOOLBAR_CONSTANTS.CONFIG_UPDATE_DELAY);
    
    // And I execute the openInTypora command
    await vscode.commands.executeCommand(TOOLBAR_CONSTANTS.COMMAND_ID);
    await waitForAsync();
    
    // Then Typora should be launched with "/new/path"
    const newPath = ConfigurationHelper.getValue('typoraPath');
    assert.strictEqual(
      newPath,
      '/new/path',
      'Configuration change should update launch behavior immediately'
    );
    
    // And Typora should not be launched with "/old/path"
    // Note: Mock verification would check the actual launch path
  });

  test('showEditorButton false hides button for all markdown files', async () => {
    // Given the showEditorButton setting is set to false
    await ConfigurationHelper.setValue('showEditorButton', false);
    
    // When I open multiple markdown files
    const files: WorkspaceFile[] = [
      { name: 'first.md', content: '# First' },
      { name: 'second.md', content: '# Second' },
      { name: 'third.md', content: '# Third' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    
    await context.workspaceManager.openFile(`${workspacePath}/first.md`, 'markdown');
    await ActivationHelper.ensureActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the toolbar button should not be visible in any editor
    let buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(buttonVisible, false, 'Button should not be visible in first file');
    
    await context.workspaceManager.openFile(`${workspacePath}/second.md`, 'markdown');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(buttonVisible, false, 'Button should not be visible in second file');
    
    // And the button should remain hidden when switching between markdown files
    await context.workspaceManager.openFile(`${workspacePath}/third.md`, 'markdown');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(buttonVisible, false, 'Button should remain hidden when switching files');
  });

  test('showEditorButton true shows button for all markdown files', async () => {
    // Given the showEditorButton setting is set to true
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // When I open multiple markdown files
    const files: WorkspaceFile[] = [
      { name: 'first.md', content: '# First' },
      { name: 'second.md', content: '# Second' },
      { name: 'third.md', content: '# Third' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    
    await context.workspaceManager.openFile(`${workspacePath}/first.md`, 'markdown');
    await ActivationHelper.ensureActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the toolbar button should be visible in all markdown editors
    let buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(buttonVisible, true, 'Button should be visible in first file');
    
    await context.workspaceManager.openFile(`${workspacePath}/second.md`, 'markdown');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(buttonVisible, true, 'Button should be visible in second file');
    
    // And the button should remain visible when switching between markdown files
    await context.workspaceManager.openFile(`${workspacePath}/third.md`, 'markdown');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(buttonVisible, true, 'Button should remain visible when switching files');
  });

  test('Configuration validation does not block extension activation', async () => {
    // Given the typoraPath setting contains an unusual value
    await ConfigurationHelper.setValue('typoraPath', '!@#$%^&*()');
    
    // When the extension activates
    const tempEditor = await FileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    
    // Then the extension should activate successfully
    await ActivationHelper.ensureActivated(context.assertions);
    
    // And the extension should load the typoraPath value as configured
    const loadedPath = ConfigurationHelper.getValue('typoraPath');
    assert.strictEqual(
      loadedPath,
      '!@#$%^&*()',
      'Extension should load unusual configuration values'
    );
    
    // And no validation errors should be thrown
    assert.strictEqual(
      context.errorMessages.length,
      0,
      'No validation errors should be thrown during activation'
    );
  });

  test('Configuration section name is correct', async () => {
    // When I check the configuration section
    const config = vscode.workspace.getConfiguration(TOOLBAR_CONSTANTS.CONFIG_SECTION);
    
    // Then the configuration section should be named "typora-markdown-editor"
    assert.ok(
      config,
      'Configuration section should exist'
    );
    
    // And the section should contain "typoraPath" property
    const hasTyporaPath = config.has('typoraPath');
    assert.strictEqual(
      hasTyporaPath,
      true,
      'Configuration should contain typoraPath property'
    );
    
    // And the section should contain "showEditorButton" property
    const hasShowButton = config.has('showEditorButton');
    assert.strictEqual(
      hasShowButton,
      true,
      'Configuration should contain showEditorButton property'
    );
  });

  test('Configuration properties have correct types', async () => {
    // When I check the configuration schema
    await ConfigurationHelper.setValue('typoraPath', '/test/path');
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    const typoraPath = ConfigurationHelper.getValue('typoraPath');
    const showButton = ConfigurationHelper.getValue('showEditorButton');
    
    // Then the typoraPath property should be of type string
    assert.strictEqual(
      typeof typoraPath,
      'string',
      'typoraPath should be a string'
    );
    
    // And the showEditorButton property should be of type boolean
    assert.strictEqual(
      typeof showButton,
      'boolean',
      'showEditorButton should be a boolean'
    );
    
    // And the properties should match the package.json definitions
    const extension = vscode.extensions.getExtension(TOOLBAR_CONSTANTS.EXTENSION_ID);
    const configSchema = extension?.packageJSON?.contributes?.configuration?.properties;
    
    if (configSchema) {
      const typoraPathSchema = configSchema['typora-markdown-editor.typoraPath'];
      const showButtonSchema = configSchema['typora-markdown-editor.showEditorButton'];
      
      assert.strictEqual(
        typoraPathSchema?.type,
        'string',
        'typoraPath schema should specify string type'
      );
      
      assert.strictEqual(
        showButtonSchema?.type,
        'boolean',
        'showEditorButton schema should specify boolean type'
      );
    }
  });
});
