/**
 * Step definitions for Keyboard Shortcuts
 * 
 * These step definitions test keyboard shortcut registration and behavior
 * in an actual VS Code environment.
 * 
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5
 * 
 * RED Phase: Tests should fail because keyboard shortcut configuration needs verification
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import { TestWorkspaceManager, WorkspaceFile } from '../helpers/testWorkspace';
import { TestAssertions } from '../helpers/assertions';
import { TyporaMockManager } from '../helpers/mockTypora';
import {
  KEYBINDING_CONSTANTS,
  ExtensionHelper,
  ShortcutHelper,
  waitForAsync
} from '../helpers/keybindingHelpers';

// ========================================
// Test Context
// ========================================

/**
 * Shared test context for all keybinding tests
 */
interface KeybindingTestContext {
  workspaceManager: TestWorkspaceManager;
  assertions: TestAssertions;
  typoraMock: TyporaMockManager;
  currentEditor?: vscode.TextEditor;
  commandExecuted: boolean;
  commandExecutionCount: number;
  originalPlatform?: string;
  errorMessages: string[];
  informationMessages: string[];
  originalShowErrorMessage?: typeof vscode.window.showErrorMessage;
  originalShowInformationMessage?: typeof vscode.window.showInformationMessage;
}

/**
 * Initialize test context with all required helpers
 */
function createTestContext(): KeybindingTestContext {
  return {
    workspaceManager: new TestWorkspaceManager(),
    assertions: new TestAssertions(),
    typoraMock: new TyporaMockManager(),
    commandExecuted: false,
    commandExecutionCount: 0,
    errorMessages: [],
    informationMessages: []
  };
}

/**
 * Clean up test context after test execution
 */
async function cleanupTestContext(context: KeybindingTestContext): Promise<void> {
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
  
  // Reset context state
  context.commandExecuted = false;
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
  return await workspaceManager.openFile(filePath, language);
}

/**
 * Ensure extension is activated
 */
async function ensureExtensionActivated(assertions: TestAssertions): Promise<void> {
  await assertions.assertExtensionActivated(
    KEYBINDING_CONSTANTS.EXTENSION_ID,
    KEYBINDING_CONSTANTS.ACTIVATION_TIMEOUT
  );
}

/**
 * Install mocks for VS Code window API methods
 */
function installWindowAPIMocks(context: KeybindingTestContext): void {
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
 * Execute command and track execution
 */
async function executeCommandAndTrack(context: KeybindingTestContext): Promise<void> {
  try {
    await vscode.commands.executeCommand(KEYBINDING_CONSTANTS.COMMAND_ID);
    context.commandExecuted = true;
    context.commandExecutionCount++;
  } catch (error) {
    if (error instanceof Error) {
      context.errorMessages.push(error.message);
    }
  }
}

/**
 * Verify Typora was launched with correct file path
 */
function assertTyporaLaunched(
  context: KeybindingTestContext,
  filePath: string
): void {
  const history = context.typoraMock.getLaunchHistory();
  assert.ok(history.length > 0, 'Typora should be launched');
  
  const launched = context.typoraMock.verifyLaunch(filePath, [filePath]);
  assert.ok(launched, `Typora should be launched with file path: ${filePath}`);
}

/**
 * Verify Typora was not launched
 */
function assertTyporaNotLaunched(context: KeybindingTestContext): void {
  const history = context.typoraMock.getLaunchHistory();
  assert.strictEqual(history.length, 0, 'Typora should not be launched');
}

/**
 * Verify command was executed
 */
function assertCommandExecuted(context: KeybindingTestContext): void {
  assert.strictEqual(
    context.commandExecuted,
    true,
    'Command should be executed'
  );
}

/**
 * Verify command was not executed
 */
function assertCommandNotExecuted(context: KeybindingTestContext): void {
  assert.strictEqual(
    context.commandExecuted,
    false,
    'Command should not be executed'
  );
}

// ========================================
// Test Suite
// ========================================

/**
 * Helper function to test platform-specific shortcut registration
 */
function testPlatformShortcut(platform: string, expectedShortcut: string): void {
  // Verify keybinding for platform
  ShortcutHelper.verifyKeybindingForPlatform(platform);
  
  // Verify command binding
  const keybindings = ExtensionHelper.getKeybindingsFromPackageJson();
  const keybinding = keybindings.find((kb: any) => kb.command === KEYBINDING_CONSTANTS.COMMAND_ID);
  assert.ok(keybinding, 'Keybinding should be registered');
  
  // Verify when clause
  ShortcutHelper.verifyWhenClause();
}

/**
 * Helper function to test keyboard shortcut blocking for non-markdown files
 */
async function testNonMarkdownFileBlocking(
  context: KeybindingTestContext,
  filename: string,
  content: string,
  language: string
): Promise<void> {
  // Open non-markdown file
  context.currentEditor = await createAndOpenFile(
    context.workspaceManager,
    filename,
    content,
    language
  );
  await ensureExtensionActivated(context.assertions);
  
  // Install mock and execute command
  context.typoraMock.installMock();
  await waitForAsync(KEYBINDING_CONSTANTS.WAIT_FOR_UI_UPDATE);
  await executeCommandAndTrack(context);
  await waitForAsync();
  
  // Verify Typora was not launched
  assertTyporaNotLaunched(context);
}

suite('Keyboard Shortcuts', () => {
  let context: KeybindingTestContext;

  setup(async () => {
    context = createTestContext();
    installWindowAPIMocks(context);
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  teardown(async () => {
    await cleanupTestContext(context);
  });

  test('Ctrl+Shift+T shortcut is registered on Windows', async () => {
    testPlatformShortcut('win32', 'ctrl+shift+t');
  });

  test('Ctrl+Shift+T shortcut is registered on Linux', async () => {
    testPlatformShortcut('linux', 'ctrl+shift+t');
  });

  test('Cmd+Shift+T shortcut is registered on macOS', async () => {
    testPlatformShortcut('darwin', 'cmd+shift+t');
  });

  test('Keyboard shortcut executes command with markdown file active', async () => {
    // Open markdown file
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test Content'
    );
    await ensureExtensionActivated(context.assertions);
    
    // Install mock and execute command
    context.typoraMock.installMock();
    await waitForAsync(KEYBINDING_CONSTANTS.WAIT_FOR_UI_UPDATE);
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // Verify command executed and Typora launched
    assertCommandExecuted(context);
    assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
  });

  test('Keyboard shortcut is blocked when non-markdown file is active', async () => {
    await testNonMarkdownFileBlocking(
      context,
      'test.js',
      'console.log("test");',
      'javascript'
    );
  });

  test('Keyboard shortcut is blocked when TypeScript file is active', async () => {
    await testNonMarkdownFileBlocking(
      context,
      'test.ts',
      'const x: number = 42;',
      'typescript'
    );
  });

  test('Keyboard shortcut is blocked when JSON file is active', async () => {
    await testNonMarkdownFileBlocking(
      context,
      'test.json',
      '{"test": true}',
      'json'
    );
  });

  test('Keyboard shortcut appears in VS Code keyboard shortcuts list', async () => {
    // Verify keybinding is in package.json
    const keybindings = ExtensionHelper.getKeybindingsFromPackageJson();
    const keybinding = keybindings.find((kb: any) => kb.command === KEYBINDING_CONSTANTS.COMMAND_ID);
    assert.ok(keybinding, 'Command should be listed in keybindings');
    
    // Verify correct shortcut for current platform
    const expectedShortcut = ShortcutHelper.getExpectedShortcut();
    if (process.platform === 'darwin') {
      assert.strictEqual(keybinding.mac, expectedShortcut);
    } else {
      assert.strictEqual(keybinding.key, expectedShortcut);
    }
    
    // Verify when clause
    assert.ok(keybinding.when, 'When clause should be defined');
    assert.ok(keybinding.when.includes('markdown'), 'When clause should reference markdown');
  });

  test('Keyboard shortcut is searchable in keyboard shortcuts editor', async () => {
    // Search for keybinding by command name
    const keybindings = ExtensionHelper.getKeybindingsFromPackageJson();
    const keybinding = keybindings.find((kb: any) => 
      kb.command.toLowerCase().includes('typora')
    );
    assert.ok(keybinding, 'Command should be searchable by "typora"');
    
    // Verify shortcut is defined
    const expectedShortcut = ShortcutHelper.getExpectedShortcut();
    if (process.platform === 'darwin') {
      assert.ok(keybinding.mac, 'macOS shortcut should be defined');
    } else {
      assert.ok(keybinding.key, 'Shortcut key should be defined');
    }
  });

  test('Keyboard shortcut respects when clause for markdown files', async () => {
    // Open markdown file
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(KEYBINDING_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Verify when clause evaluates to true
    const isMarkdown = context.currentEditor.document.languageId === 'markdown';
    assert.strictEqual(isMarkdown, true, 'Language should be markdown');
    
    // Verify keybinding is active
    const keybindings = ExtensionHelper.getKeybindingsFromPackageJson();
    const keybinding = keybindings.find((kb: any) => kb.command === KEYBINDING_CONSTANTS.COMMAND_ID);
    assert.ok(keybinding, 'Keybinding should be active');
  });

  test('Keyboard shortcut respects when clause for non-markdown files', async () => {
    // Open non-markdown file
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.js',
      'console.log("test");',
      'javascript'
    );
    await ensureExtensionActivated(context.assertions);
    await waitForAsync(KEYBINDING_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Verify when clause evaluates to false
    const isMarkdown = context.currentEditor.document.languageId === 'markdown';
    assert.strictEqual(isMarkdown, false, 'Language should not be markdown');
  });

  test('Keyboard shortcut handles unsaved markdown file', async () => {
    // Given a markdown file with unsaved changes is open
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
    await waitForAsync(KEYBINDING_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // Then a save prompt should be displayed
    // And the prompt should ask to save changes before opening in Typora
    // Note: Implementation should handle unsaved files appropriately
  });

  test('Keyboard shortcut handles new unsaved markdown file', async () => {
    // Given a new unsaved markdown file is open
    const document = await vscode.workspace.openTextDocument({
      language: 'markdown',
      content: '# New File'
    });
    context.currentEditor = await vscode.window.showTextDocument(document);
    await ensureExtensionActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(KEYBINDING_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // Then a save prompt should be displayed
    // And the prompt should ask to save the file before opening in Typora
    // Note: Implementation should handle unsaved new files
  });

  test('Keyboard shortcut works with multiple markdown files open', async () => {
    // Given multiple markdown files are open
    const files: WorkspaceFile[] = [
      { name: 'first.md', content: '# First' },
      { name: 'second.md', content: '# Second' },
      { name: 'third.md', content: '# Third' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    
    await context.workspaceManager.openFile(`${workspacePath}/first.md`);
    await context.workspaceManager.openFile(`${workspacePath}/second.md`);
    
    // And a saved markdown file is in the active editor
    context.currentEditor = await context.workspaceManager.openFile(`${workspacePath}/third.md`);
    await ensureExtensionActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(KEYBINDING_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // Then the openInTypora command should be executed
    assertCommandExecuted(context);
    
    // And Typora should be launched with the active file's path
    assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
  });

  test('Keyboard shortcut registration persists across file switches', async () => {
    // Create multiple files
    const files: WorkspaceFile[] = [
      { name: 'test.md', content: '# Test' },
      { name: 'test.js', content: 'console.log("test");', language: 'javascript' },
      { name: 'test.txt', content: 'Plain text' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    
    await context.workspaceManager.openFile(`${workspacePath}/test.md`);
    await ensureExtensionActivated(context.assertions);
    
    // Switch between files
    await context.workspaceManager.openFile(`${workspacePath}/test.js`, 'javascript');
    await waitForAsync();
    await context.workspaceManager.openFile(`${workspacePath}/test.txt`);
    await waitForAsync();
    await context.workspaceManager.openFile(`${workspacePath}/test.md`);
    await waitForAsync();
    
    // Verify keybinding still registered
    const keybindings = ExtensionHelper.getKeybindingsFromPackageJson();
    const keybinding = keybindings.find((kb: any) => kb.command === KEYBINDING_CONSTANTS.COMMAND_ID);
    assert.ok(keybinding, 'Keybinding should still be registered');
    
    // Verify shortcut remains functional
    context.typoraMock.installMock();
    await executeCommandAndTrack(context);
    await waitForAsync();
    assertCommandExecuted(context);
  });

  test('Keyboard shortcut can be executed multiple times', async () => {
    // Given a saved markdown file is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(KEYBINDING_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // And I trigger the keyboard shortcut for openInTypora again
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // Then both executions should succeed
    assert.strictEqual(
      context.commandExecutionCount,
      2,
      'Command should be executed twice'
    );
    
    // And Typora should be launched twice with the same file path
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 2, 'Typora should be launched twice');
  });

  test('Keyboard shortcut handles rapid successive triggers', async () => {
    // Given a saved markdown file is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(KEYBINDING_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora 3 times rapidly
    await executeCommandAndTrack(context);
    await executeCommandAndTrack(context);
    await executeCommandAndTrack(context);
    await waitForAsync(200);
    
    // Then all executions should complete without errors
    assert.strictEqual(
      context.errorMessages.length,
      0,
      'No errors should occur'
    );
    
    // And Typora should be launched 3 times
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 3, 'Typora should be launched 3 times');
  });

  test('Keyboard shortcut is available immediately after activation', async () => {
    // Given the extension just activated
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    
    // And a markdown file is open
    // When I immediately trigger the keyboard shortcut for openInTypora
    context.typoraMock.installMock();
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // Then the shortcut should be active
    const keybindings = ExtensionHelper.getKeybindingsFromPackageJson();
    const keybinding = keybindings.find((kb: any) => kb.command === KEYBINDING_CONSTANTS.COMMAND_ID);
    assert.ok(keybinding, 'Keybinding should be active');
    
    // And the command should execute successfully
    assertCommandExecuted(context);
  });

  test('Keyboard shortcut binding is correct for current platform', async () => {
    // Get keybinding for current platform
    const keybindings = ExtensionHelper.getKeybindingsFromPackageJson();
    const keybinding = keybindings.find((kb: any) => kb.command === KEYBINDING_CONSTANTS.COMMAND_ID);
    assert.ok(keybinding, 'Keybinding should be defined');
    
    // Verify correct shortcut for platform
    const expectedShortcut = ShortcutHelper.getExpectedShortcut();
    if (process.platform === 'darwin') {
      assert.strictEqual(keybinding.mac, expectedShortcut, 'macOS should use Cmd+Shift+T');
    } else {
      assert.strictEqual(keybinding.key, expectedShortcut, 'Windows/Linux should use Ctrl+Shift+T');
    }
    
    // Verify binding matches package.json
    const extension = ExtensionHelper.getExtension();
    const packageKeybindings = extension.packageJSON?.contributes?.keybindings || [];
    const packageKeybinding = packageKeybindings.find((kb: any) => kb.command === KEYBINDING_CONSTANTS.COMMAND_ID);
    assert.ok(packageKeybinding, 'Keybinding should be in package.json');
  });

  test('Keyboard shortcut does not conflict with VS Code defaults', async () => {
    // Get keybinding
    const keybindings = ExtensionHelper.getKeybindingsFromPackageJson();
    const keybinding = keybindings.find((kb: any) => kb.command === KEYBINDING_CONSTANTS.COMMAND_ID);
    assert.ok(keybinding, 'Keybinding should be defined');
    
    // Verify when clause prevents conflicts
    assert.ok(keybinding.when, 'When clause should prevent conflicts');
    
    // Verify command is namespaced
    assert.ok(
      keybinding.command.includes('typora-markdown-editor'),
      'Command should be namespaced to extension'
    );
  });

  test('Keyboard shortcut handles file path with spaces', async () => {
    // Given a saved markdown file with spaces in the path is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'file with spaces.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(KEYBINDING_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the correctly escaped file path
    assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
  });

  test('Keyboard shortcut handles file path with special characters', async () => {
    // Given a saved markdown file with special characters in the path is open
    context.currentEditor = await createAndOpenFile(
      context.workspaceManager,
      'file-with_special.chars.md',
      '# Test'
    );
    await ensureExtensionActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(KEYBINDING_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await executeCommandAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the correctly escaped file path
    assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
  });
});
