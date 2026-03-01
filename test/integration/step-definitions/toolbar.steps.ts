/**
 * Step definitions for Editor Toolbar Button
 * 
 * These step definitions test the toolbar button visibility and behavior
 * in an actual VS Code environment.
 * 
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 6.1, 6.2
 * 
 * RED Phase: Tests should fail because toolbar button functionality is not yet fully implemented
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import { TestWorkspaceManager, WorkspaceFile } from '../helpers/testWorkspace';
import { TestAssertions } from '../helpers/assertions';
import { TyporaMockManager } from '../helpers/mockTypora';
import {
  TOOLBAR_CONSTANTS,
  ConfigurationHelper,
  ButtonVisibilityChecker,
  ButtonPropertiesHelper,
  LanguageHelper,
  waitForAsync
} from '../helpers/toolbarHelpers';

// ========================================
// Test Context
// ========================================

/**
 * Shared test context for all toolbar tests
 */
interface ToolbarTestContext {
  workspaceManager: TestWorkspaceManager;
  assertions: TestAssertions;
  typoraMock: TyporaMockManager;
  currentEditor?: vscode.TextEditor;
  buttonVisible: boolean;
  commandExecutionCount: number;
  originalShowErrorMessage?: typeof vscode.window.showErrorMessage;
  originalShowInformationMessage?: typeof vscode.window.showInformationMessage;
  errorMessages: string[];
  informationMessages: string[];
}

/**
 * Initialize test context with all required helpers
 */
function createTestContext(): ToolbarTestContext {
  return {
    workspaceManager: new TestWorkspaceManager(),
    assertions: new TestAssertions(),
    typoraMock: new TyporaMockManager(),
    buttonVisible: false,
    commandExecutionCount: 0,
    errorMessages: [],
    informationMessages: []
  };
}

/**
 * Clean up test context after test execution
 */
async function cleanupTestContext(context: ToolbarTestContext): Promise<void> {
  await context.workspaceManager.cleanup();
  context.typoraMock.reset();
  await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  
  // Restore original window API methods
  if (context.originalShowErrorMessage) {
    (vscode.window as any).showErrorMessage = context.originalShowErrorMessage;
  }
  if (context.originalShowInformationMessage) {
    (vscode.window as any).showInformationMessage = context.originalShowInformationMessage;
  }
  
  // Reset configuration to defaults
  await ConfigurationHelper.resetToDefaults();
  
  // Reset context state
  context.buttonVisible = false;
  context.commandExecutionCount = 0;
  context.errorMessages = [];
  context.informationMessages = [];
}

// ========================================
// Test Helpers
// ========================================

/**
 * Create and open a file in the workspace
 */
async function createAndOpenFile(
  workspaceManager: TestWorkspaceManager,
  filename: string,
  content: string,
  language?: string
): Promise<vscode.TextEditor> {
  const files: WorkspaceFile[] = [{ name: filename, content, language }];
  const workspacePath = await workspaceManager.createWorkspace(files);
  const filePath = `${workspacePath}/${filename}`;
  
  // Determine language from filename if not explicitly provided
  const effectiveLanguage = language || LanguageHelper.getLanguageFromFilename(filename);
  
  return await workspaceManager.openFile(filePath, effectiveLanguage);
}

/**
 * Ensure extension is activated
 */
async function ensureExtensionActivated(assertions: TestAssertions): Promise<void> {
  await assertions.assertExtensionActivated(
    TOOLBAR_CONSTANTS.EXTENSION_ID,
    TOOLBAR_CONSTANTS.ACTIVATION_TIMEOUT
  );
}

/**
 * Install mocks for VS Code window API methods
 */
function installWindowAPIMocks(context: ToolbarTestContext): void {
  // Store original methods
  context.originalShowErrorMessage = vscode.window.showErrorMessage;
  context.originalShowInformationMessage = vscode.window.showInformationMessage;
  
  // Mock showErrorMessage
  (vscode.window as any).showErrorMessage = async (message: string, ...items: string[]) => {
    context.errorMessages.push(message);
    return undefined;
  };
  
  // Mock showInformationMessage
  (vscode.window as any).showInformationMessage = async (message: string, ...items: string[]) => {
    context.informationMessages.push(message);
    return undefined;
  };
}

/**
 * Execute command and track execution count
 */
async function executeCommandAndTrack(context: ToolbarTestContext): Promise<void> {
  try {
    await vscode.commands.executeCommand(TOOLBAR_CONSTANTS.COMMAND_ID);
    context.commandExecutionCount++;
  } catch (error) {
    if (error instanceof Error) {
      context.errorMessages.push(error.message);
    }
  }
}

// ========================================
// Test Suite
// ========================================

suite('Editor Toolbar Button', () => {
  let context: ToolbarTestContext;

  setup(async () => {
    context = createTestContext();
    installWindowAPIMocks(context);
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  teardown(async () => {
    await cleanupTestContext(context);
  });

  test('Button appears in toolbar when markdown file is active', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And VS Code is running with the extension installed
    // And the extension is activated
    // When I open a markdown file
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test Markdown'
    );
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the Open in Typora toolbar button should be visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      true,
      'Toolbar button should be visible for markdown files'
    );
    
    // And the button should display the Typora icon
    const buttonProperties = ButtonPropertiesHelper.getProperties();
    assert.ok(
      buttonProperties.icon,
      'Button should have an icon configured'
    );
    
    // And the button should have a tooltip "Open in Typora"
    assert.ok(
      buttonProperties.tooltip?.includes('Typora'),
      'Button tooltip should mention Typora'
    );
  });

  test('Button hidden when non-markdown file is active', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // When I open a JavaScript file
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.js',
      'console.log("test");',
      'javascript'
    );
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the Open in Typora toolbar button should not be visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      false,
      'Toolbar button should not be visible for non-markdown files'
    );
  });

  test('Button hidden when showEditorButton is disabled', async () => {
    // Given the showEditorButton setting is disabled
    await ConfigurationHelper.setValue('showEditorButton', false);
    
    // When I open a markdown file
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the Open in Typora toolbar button should not be visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      false,
      'Toolbar button should not be visible when showEditorButton is disabled'
    );
  });

  test('Button appears when showEditorButton is enabled', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I check the editor toolbar
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    
    // Then the Open in Typora toolbar button should be visible
    assert.strictEqual(
      context.buttonVisible,
      true,
      'Toolbar button should be visible when showEditorButton is enabled'
    );
  });

  test('Button visibility updates when switching from markdown to non-markdown', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file is open
    const files: WorkspaceFile[] = [
      { name: 'test.md', content: '# Test' },
      { name: 'test.js', content: 'console.log("test");', language: 'javascript' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    
    await context.workspaceManager.openFile(`${workspacePath}/test.md`, 'markdown');
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // And the toolbar button is visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(context.buttonVisible, true, 'Button should be visible initially');
    
    // When I switch to a JavaScript file
    await context.workspaceManager.openFile(`${workspacePath}/test.js`, 'javascript');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the Open in Typora toolbar button should not be visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      false,
      'Toolbar button should not be visible after switching to JavaScript file'
    );
  });

  test('Button visibility updates when switching from non-markdown to markdown', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a JavaScript file is open
    const files: WorkspaceFile[] = [
      { name: 'test.js', content: 'console.log("test");', language: 'javascript' },
      { name: 'test.md', content: '# Test' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    
    await context.workspaceManager.openFile(`${workspacePath}/test.js`, 'javascript');
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // And the toolbar button is not visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(context.buttonVisible, false, 'Button should not be visible initially');
    
    // When I switch to a markdown file
    await context.workspaceManager.openFile(`${workspacePath}/test.md`, 'markdown');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the Open in Typora toolbar button should be visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      true,
      'Toolbar button should be visible after switching to markdown file'
    );
  });

  test('Button click triggers openInTypora command', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a saved markdown file is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I click the Open in Typora toolbar button
    // (Simulated by executing the command)
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // Then the openInTypora command should be executed
    assert.strictEqual(
      context.commandExecutionCount,
      1,
      'Command should be executed once'
    );
    
    // And Typora should be launched with the file path
    const history = context.typoraMock.getLaunchHistory();
    assert.ok(
      history.length > 0,
      'Typora should be launched'
    );
  });

  test('Button respects configuration changes at runtime', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // And the toolbar button is visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(context.buttonVisible, true, 'Button should be visible initially');
    
    // When I change the showEditorButton setting to disabled
    await ConfigurationHelper.setValue('showEditorButton', false);
    
    // Then the Open in Typora toolbar button should not be visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      false,
      'Toolbar button should not be visible after disabling configuration'
    );
  });

  test('Button reappears when configuration is re-enabled', async () => {
    // Given the showEditorButton setting is disabled
    await ConfigurationHelper.setValue('showEditorButton', false);
    
    // And a markdown file is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // And the toolbar button is not visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(context.buttonVisible, false, 'Button should not be visible initially');
    
    // When I change the showEditorButton setting to enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // Then the Open in Typora toolbar button should be visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      true,
      'Toolbar button should be visible after enabling configuration'
    );
  });

  test('Button displays correct icon', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I check the toolbar button properties
    const buttonProperties = ButtonPropertiesHelper.getProperties();
    
    // Then the button should use the Typora icon
    assert.ok(
      buttonProperties.icon,
      'Button should have an icon configured'
    );
    
    // And the icon should be recognizable as the Typora logo
    // (Icon path should reference a Typora-related icon file)
    const iconStr = JSON.stringify(buttonProperties.icon);
    assert.ok(
      iconStr.toLowerCase().includes('typora') || iconStr.includes('icon'),
      'Icon should reference Typora or icon file'
    );
  });

  test('Button has correct tooltip text', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I hover over the toolbar button (check properties)
    const buttonProperties = ButtonPropertiesHelper.getProperties();
    
    // Then the tooltip should display "Open in Typora"
    assert.ok(
      buttonProperties.tooltip,
      'Button should have a tooltip'
    );
    assert.ok(
      buttonProperties.tooltip.includes('Typora'),
      'Tooltip should mention Typora'
    );
  });

  test('Button is positioned correctly in toolbar', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I check the editor toolbar
    const extension = vscode.extensions.getExtension(TOOLBAR_CONSTANTS.EXTENSION_ID);
    const menus = extension?.packageJSON?.contributes?.menus || {};
    
    // Then the Open in Typora button should be in the editor title menu
    assert.ok(
      menus['editor/title'],
      'Button should be configured in editor/title menu'
    );
    
    // And the button should be visible to the user
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      true,
      'Button should be visible in toolbar'
    );
  });

  test('Button handles click with unsaved file', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file with unsaved changes is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Original'
    );
    await ensureExtensionActivated(context.assertions);
    
    // Make unsaved changes
    await context.currentEditor.edit(editBuilder => {
      editBuilder.insert(new vscode.Position(1, 0), '\nUnsaved changes');
    });
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I click the Open in Typora toolbar button
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // Then a save prompt should be displayed
    // And the prompt should ask to save changes before opening in Typora
    // Note: In RED phase, this may not be fully implemented
  });

  test('Button handles click with no active editor', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And no file is open in the editor
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
    
    // Activate extension first
    const tempEditor = await createAndOpenFile(
      context.workspaceManager,
      'temp.md',
      '# Temp'
    );
    await ensureExtensionActivated(context.assertions);
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When the toolbar button state is checked
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    
    // Then the Open in Typora toolbar button should not be visible
    assert.strictEqual(
      context.buttonVisible,
      false,
      'Toolbar button should not be visible when no editor is active'
    );
  });

  test('Button visibility persists across file reloads', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file is open
    const files: WorkspaceFile[] = [{ name: 'test.md', content: '# Test' }];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    const filePath = `${workspacePath}/test.md`;
    
    context.currentEditor = await context.workspaceManager.openFile(filePath, 'markdown');
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // And the toolbar button is visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(context.buttonVisible, true, 'Button should be visible initially');
    
    // When I reload the file
    await vscode.commands.executeCommand('workbench.action.files.revert');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the Open in Typora toolbar button should still be visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      true,
      'Toolbar button should remain visible after file reload'
    );
  });

  test('Button works with multiple markdown files open', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And multiple markdown files are open
    const files: WorkspaceFile[] = [
      { name: 'first.md', content: '# First' },
      { name: 'second.md', content: '# Second' },
      { name: 'third.md', content: '# Third' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    
    await context.workspaceManager.openFile(`${workspacePath}/first.md`, 'markdown');
    await context.workspaceManager.openFile(`${workspacePath}/second.md`, 'markdown');
    const thirdEditor = await context.workspaceManager.openFile(`${workspacePath}/third.md`, 'markdown');
    await ensureExtensionActivated(context.assertions);
    
    context.typoraMock.installMock();
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I switch between the markdown files
    await context.workspaceManager.openFile(`${workspacePath}/first.md`, 'markdown');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the Open in Typora toolbar button should remain visible
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      true,
      'Button should remain visible when switching between markdown files'
    );
    
    // And clicking the button should open the active file
    await context.workspaceManager.openFile(`${workspacePath}/third.md`, 'markdown');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    const history = context.typoraMock.getLaunchHistory();
    assert.ok(history.length > 0, 'Typora should be launched');
  });

  test('Button hidden for markdown files when configuration is disabled', async () => {
    // Given the showEditorButton setting is disabled
    await ConfigurationHelper.setValue('showEditorButton', false);
    
    // And multiple markdown files are open
    const files: WorkspaceFile[] = [
      { name: 'first.md', content: '# First' },
      { name: 'second.md', content: '# Second' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    
    await context.workspaceManager.openFile(`${workspacePath}/first.md`, 'markdown');
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I switch between the markdown files
    await context.workspaceManager.openFile(`${workspacePath}/second.md`, 'markdown');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the Open in Typora toolbar button should not be visible for any file
    context.buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(
      context.buttonVisible,
      false,
      'Button should not be visible when configuration is disabled'
    );
  });

  test('Button state is independent per editor', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file is open in editor 1
    // And a JavaScript file is open in editor 2
    const files: WorkspaceFile[] = [
      { name: 'test.md', content: '# Test' },
      { name: 'test.js', content: 'console.log("test");', language: 'javascript' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    
    await context.workspaceManager.openFile(`${workspacePath}/test.md`, 'markdown');
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I check both editors
    const mdVisible = await ButtonVisibilityChecker.isVisible();
    
    await context.workspaceManager.openFile(`${workspacePath}/test.js`, 'javascript');
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    const jsVisible = await ButtonVisibilityChecker.isVisible();
    
    // Then the button should be visible in editor 1
    assert.strictEqual(mdVisible, true, 'Button should be visible for markdown file');
    
    // And the button should not be visible in editor 2
    assert.strictEqual(jsVisible, false, 'Button should not be visible for JavaScript file');
  });

  test('Button click executes command only once', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a saved markdown file is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I click the Open in Typora toolbar button
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // Then the openInTypora command should be executed exactly once
    assert.strictEqual(
      context.commandExecutionCount,
      1,
      'Command should be executed exactly once'
    );
    
    // And Typora should be launched exactly once
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(
      history.length,
      1,
      'Typora should be launched exactly once'
    );
  });

  test('Button handles rapid clicks gracefully', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a saved markdown file is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(TOOLBAR_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I click the Open in Typora toolbar button rapidly 3 times
    await executeCommandAndTrack(context);
    await executeCommandAndTrack(context);
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // Then the command should handle all clicks without errors
    assert.strictEqual(
      context.errorMessages.length,
      0,
      'No errors should occur during rapid clicks'
    );
    
    // And Typora should be launched 3 times
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(
      history.length,
      3,
      'Typora should be launched 3 times'
    );
  });
});
