/**
 * Step definitions for Command Registration and Execution
 * 
 * These step definitions test command registration and execution behavior
 * in an actual VS Code environment.
 * 
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 11.1, 11.2
 * 
 * RED Phase: Tests should fail because command functionality is not yet fully implemented
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import { TestWorkspaceManager, WorkspaceFile } from '../helpers/testWorkspace';
import { TestAssertions } from '../helpers/assertions';
import { TyporaMockManager } from '../helpers/mockTypora';

// ========================================
// Constants
// ========================================

const EXTENSION_ID = 'typora-vscode.typora-markdown-editor';
const COMMAND_ID = 'typora-markdown-editor.openInTypora';
const COMMAND_TIMEOUT = 2000;
const ACTIVATION_TIMEOUT = 5000;

// ========================================
// Test Context
// ========================================

/**
 * Shared test context for all command tests
 */
interface CommandTestContext {
  workspaceManager: TestWorkspaceManager;
  assertions: TestAssertions;
  typoraMock: TyporaMockManager;
  errorMessages: string[];
  informationMessages: string[];
  savePromptShown: boolean;
  userSavedFile: boolean;
  userCancelledSave: boolean;
  originalShowErrorMessage?: typeof vscode.window.showErrorMessage;
  originalShowInformationMessage?: typeof vscode.window.showInformationMessage;
}

/**
 * Initialize test context with all required helpers
 */
function createTestContext(): CommandTestContext {
  const workspaceManager = new TestWorkspaceManager();
  const assertions = new TestAssertions();
  const typoraMock = new TyporaMockManager();
  
  return {
    workspaceManager,
    assertions,
    typoraMock,
    errorMessages: [],
    informationMessages: [],
    savePromptShown: false,
    userSavedFile: false,
    userCancelledSave: false
  };
}

/**
 * Clean up test context after test execution
 */
async function cleanupTestContext(context: CommandTestContext): Promise<void> {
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
  
  context.errorMessages = [];
  context.informationMessages = [];
  context.savePromptShown = false;
  context.userSavedFile = false;
  context.userCancelledSave = false;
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
  return await workspaceManager.openFile(filePath);
}

/**
 * Ensure extension is activated
 */
async function ensureExtensionActivated(assertions: TestAssertions): Promise<void> {
  await assertions.assertExtensionActivated(EXTENSION_ID, ACTIVATION_TIMEOUT);
}

/**
 * Execute command and capture any errors
 */
async function executeCommandSafely(
  context: CommandTestContext,
  commandId: string
): Promise<void> {
  try {
    await vscode.commands.executeCommand(commandId);
  } catch (error) {
    if (error instanceof Error) {
      context.errorMessages.push(error.message);
    }
  }
}

/**
 * Wait for a short period to allow async operations to complete
 */
async function waitForAsync(ms: number = 100): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Install mocks for VS Code window API methods
 * This prevents modal dialogs from blocking test execution
 */
function installWindowAPIMocks(context: CommandTestContext): void {
  // Store original methods
  context.originalShowErrorMessage = vscode.window.showErrorMessage;
  context.originalShowInformationMessage = vscode.window.showInformationMessage;
  
  // Mock showErrorMessage to capture messages without showing dialogs
  (vscode.window as any).showErrorMessage = async (message: string, ...items: string[]) => {
    context.errorMessages.push(message);
    // Return undefined (user dismissed dialog)
    return undefined;
  };
  
  // Mock showInformationMessage to capture messages without showing dialogs
  (vscode.window as any).showInformationMessage = async (message: string, ...items: string[]) => {
    context.informationMessages.push(message);
    // Return undefined (user dismissed dialog)
    return undefined;
  };
}

/**
 * Setup test environment with a markdown file and activated extension
 */
async function setupMarkdownTest(
  context: CommandTestContext,
  filename: string = 'test.md',
  content: string = '# Test'
): Promise<vscode.TextEditor> {
  const editor = await createAndOpenFile(context.workspaceManager, filename, content);
  await ensureExtensionActivated(context.assertions);
  return editor;
}

/**
 * Verify Typora was launched with the correct file path
 */
function assertTyporaLaunched(
  context: CommandTestContext,
  filePath: string,
  message?: string
): void {
  const history = context.typoraMock.getLaunchHistory();
  assert.ok(history.length > 0, message || 'Typora should be launched');
  
  const launched = context.typoraMock.verifyLaunch(filePath, [filePath]);
  assert.ok(launched, `Typora should be launched with file path: ${filePath}`);
}

/**
 * Verify no errors occurred during command execution
 */
function assertNoErrors(context: CommandTestContext): void {
  assert.strictEqual(
    context.errorMessages.length,
    0,
    `Command should not throw errors, but got: ${context.errorMessages.join(', ')}`
  );
}

/**
 * Verify an error occurred with expected content
 */
function assertErrorOccurred(context: CommandTestContext, expectedKeywords: string[]): void {
  const allMessages = [...context.errorMessages, ...context.informationMessages];
  
  assert.ok(
    allMessages.length > 0,
    'An error or information message should be displayed'
  );
  
  const messageText = allMessages.join(' ').toLowerCase();
  const hasExpectedKeyword = expectedKeywords.some(keyword => 
    messageText.includes(keyword.toLowerCase())
  );
  
  assert.ok(
    hasExpectedKeyword,
    `Message should contain one of: ${expectedKeywords.join(', ')}. Got: ${messageText}`
  );
}

/**
 * Verify Typora was not launched
 */
function assertTyporaNotLaunched(context: CommandTestContext): void {
  const history = context.typoraMock.getLaunchHistory();
  assert.strictEqual(history.length, 0, 'Typora should not be launched');
}

// ========================================
// Test Suite
// ========================================

suite('Command Registration and Execution', () => {
  let context: CommandTestContext;

  setup(async () => {
    context = createTestContext();
    installWindowAPIMocks(context);
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  teardown(async () => {
    await cleanupTestContext(context);
  });

  test('openInTypora command is registered after activation', async () => {
    // Given VS Code is running with the extension installed
    // And the extension is activated
    await setupMarkdownTest(context);

    // When I check the command registry
    const commands = await vscode.commands.getCommands(true);

    // Then the typora-markdown-editor.openInTypora command should be registered
    assert.ok(
      commands.includes(COMMAND_ID),
      `Command ${COMMAND_ID} should be registered`
    );
  });

  test('openInTypora command appears in command palette', async () => {
    // Given the extension is activated
    await setupMarkdownTest(context);

    // When I open the command palette
    const commands = await vscode.commands.getCommands(true);

    // Then the "Typora: Open in Typora" command should be available
    assert.ok(commands.includes(COMMAND_ID));

    // And the command should be searchable by "typora"
    // And the command should be searchable by "open"
    // Note: Command palette search is handled by VS Code based on package.json title
    // We verify the command is registered, which makes it searchable
  });

  test('Command executes successfully with active markdown editor', async () => {
    // Given a saved markdown file is open in the active editor
    const editor = await setupMarkdownTest(context, 'test.md', '# Test Content');

    // And the Typora mock is installed
    context.typoraMock.installMock();

    // When I execute the openInTypora command
    await executeCommandSafely(context, COMMAND_ID);
    await waitForAsync();

    // Then the command should execute without throwing errors
    assertNoErrors(context);

    // And Typora should be launched with the correct file path
    assertTyporaLaunched(context, editor.document.uri.fsPath);
  });

  test('Command executes successfully with markdown file in non-active editor', async () => {
    // Given multiple files are open
    const files: WorkspaceFile[] = [
      { name: 'first.md', content: '# First' },
      { name: 'second.md', content: '# Second' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    
    // Open first file
    await context.workspaceManager.openFile(`${workspacePath}/first.md`);
    
    // And a saved markdown file is in the active editor
    const activeEditor = await context.workspaceManager.openFile(`${workspacePath}/second.md`);
    await ensureExtensionActivated(context.assertions);

    // And the Typora mock is installed
    context.typoraMock.installMock();

    // When I execute the openInTypora command
    await executeCommandSafely(context, COMMAND_ID);
    await waitForAsync();

    // Then the command should execute without throwing errors
    assertNoErrors(context);

    // And Typora should be launched with the active file's path
    assertTyporaLaunched(context, activeEditor.document.uri.fsPath);
  });

  test('Command handles no active editor gracefully', async () => {
    // Given no file is open in the editor
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
    
    // Activate extension by opening and closing a markdown file
    await setupMarkdownTest(context, 'temp.md', '# Temp');
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');

    // When I execute the openInTypora command
    await executeCommandSafely(context, COMMAND_ID);
    await waitForAsync();

    // Then an error message should be displayed indicating no active editor or markdown file
    assertErrorOccurred(context, ['no', 'markdown', 'file']);

    // And Typora should not be launched
    assertTyporaNotLaunched(context);
  });

  test('Command handles non-markdown file gracefully', async () => {
    // Given a JavaScript file is open in the active editor
    await createAndOpenFile(context.workspaceManager, 'test.js', 'console.log("test");', 'javascript');
    await ensureExtensionActivated(context.assertions);

    // When I execute the openInTypora command
    await executeCommandSafely(context, COMMAND_ID);
    await waitForAsync();

    // Then an error message should be displayed indicating file is not markdown
    assertErrorOccurred(context, ['markdown', 'not']);

    // And Typora should not be launched
    assertTyporaNotLaunched(context);
  });

  test('Command handles unsaved file with changes', async () => {
    // Given a markdown file with unsaved changes is open
    const editor = await createAndOpenFile(context.workspaceManager, 'test.md', '# Original');
    await ensureExtensionActivated(context.assertions);

    // Make unsaved changes
    await editor.edit(editBuilder => {
      editBuilder.insert(new vscode.Position(1, 0), '\nUnsaved changes');
    });

    // And the Typora mock is installed
    context.typoraMock.installMock();

    // When I execute the openInTypora command
    await executeCommandSafely(context, COMMAND_ID);
    await waitForAsync();

    // Then a save prompt should be displayed
    // And the prompt should ask to save changes before opening in Typora
    // Note: In RED phase, we expect this to fail or not be fully implemented
    // The implementation should handle unsaved files appropriately
  });

  test('Command handles unsaved new file', async () => {
    // Given a new unsaved markdown file is open
    const document = await vscode.workspace.openTextDocument({
      language: 'markdown',
      content: '# New File'
    });
    await vscode.window.showTextDocument(document);
    await ensureExtensionActivated(context.assertions);

    // And the Typora mock is installed
    context.typoraMock.installMock();

    // When I execute the openInTypora command
    await executeCommandSafely(context, COMMAND_ID);
    await waitForAsync();

    // Then a save prompt should be displayed
    // And the prompt should ask to save the file before opening in Typora
    // Note: Implementation should handle unsaved new files
  });

  test('Command handles file path with spaces', async () => {
    // Given a saved markdown file with spaces in the path is open
    const editor = await setupMarkdownTest(context, 'file with spaces.md', '# Test');

    // And the Typora mock is installed
    context.typoraMock.installMock();

    // When I execute the openInTypora command
    await executeCommandSafely(context, COMMAND_ID);
    await waitForAsync();

    // Then Typora should be launched with the correctly escaped file path
    assertTyporaLaunched(context, editor.document.uri.fsPath, 'File path with spaces should be handled correctly');
  });

  test('Command handles file path with special characters', async () => {
    // Given a saved markdown file with special characters in the path is open
    const editor = await setupMarkdownTest(context, 'file-with_special.chars.md', '# Test');

    // And the Typora mock is installed
    context.typoraMock.installMock();

    // When I execute the openInTypora command
    await executeCommandSafely(context, COMMAND_ID);
    await waitForAsync();

    // Then Typora should be launched with the correctly escaped file path
    assertTyporaLaunched(context, editor.document.uri.fsPath, 'File path with special characters should be handled correctly');
  });

  test('Command can be executed multiple times', async () => {
    // Given a saved markdown file is open
    const editor = await setupMarkdownTest(context);

    // And the Typora mock is installed
    context.typoraMock.installMock();

    // When I execute the openInTypora command twice
    await executeCommandSafely(context, COMMAND_ID);
    await waitForAsync();
    await executeCommandSafely(context, COMMAND_ID);
    await waitForAsync();

    // Then both executions should succeed
    assertNoErrors(context);

    // And Typora should be launched twice with the same file path
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 2, 'Typora should be launched twice');

    const filePath = editor.document.uri.fsPath;
    assert.ok(history[0].args.some(arg => arg.includes(filePath)));
    assert.ok(history[1].args.some(arg => arg.includes(filePath)));
  });

  test('Command handles rapid successive executions', async () => {
    // Given a saved markdown file is open
    await setupMarkdownTest(context);

    // And the Typora mock is installed
    context.typoraMock.installMock();

    // When I execute the openInTypora command 5 times rapidly
    const executions = Array(5).fill(null).map(() => 
      executeCommandSafely(context, COMMAND_ID)
    );
    await Promise.all(executions);
    await waitForAsync(200);

    // Then all executions should complete without errors
    assertNoErrors(context);

    // And Typora should be launched 5 times
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 5, 'Typora should be launched 5 times');
  });

  test('Command is available immediately after activation', async () => {
    // Given the extension just activated
    await setupMarkdownTest(context);

    // When I immediately execute the openInTypora command
    context.typoraMock.installMock();
    await executeCommandSafely(context, COMMAND_ID);
    await waitForAsync();

    // Then the command should be available
    const commands = await vscode.commands.getCommands(true);
    assert.ok(commands.includes(COMMAND_ID));

    // And the command should execute successfully
    assertNoErrors(context);
  });

  test('Command registration persists across file switches', async () => {
    // Given the extension is activated
    const files: WorkspaceFile[] = [
      { name: 'first.md', content: '# First' },
      { name: 'second.md', content: '# Second' },
      { name: 'third.txt', content: 'Plain text' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    await context.workspaceManager.openFile(`${workspacePath}/first.md`);
    await ensureExtensionActivated(context.assertions);

    // When I switch between multiple files
    await context.workspaceManager.openFile(`${workspacePath}/second.md`);
    await waitForAsync();
    await context.workspaceManager.openFile(`${workspacePath}/third.txt`);
    await waitForAsync();
    await context.workspaceManager.openFile(`${workspacePath}/first.md`);
    await waitForAsync();

    // And I check the command registry
    const commands = await vscode.commands.getCommands(true);

    // Then the openInTypora command should still be registered
    assert.ok(commands.includes(COMMAND_ID));

    // And the command should remain executable
    context.typoraMock.installMock();
    await executeCommandSafely(context, COMMAND_ID);
    await waitForAsync();
    assertNoErrors(context);
  });
});
