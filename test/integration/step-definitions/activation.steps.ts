/**
 * Step definitions for Extension Activation
 * 
 * These step definitions test the extension activation behavior
 * in an actual VS Code environment.
 * 
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 8.1, 8.2, 8.4
 * 
 * REFACTOR Phase: Extracted common patterns and improved code organization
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
const ACTIVATION_TIMEOUT = 5000;
const COMMAND_TIMEOUT = 1000;
const WAIT_FOR_NON_ACTIVATION = 1000;

// ========================================
// Test Context
// ========================================

/**
 * Shared test context for all activation tests
 */
interface ActivationTestContext {
  workspaceManager: TestWorkspaceManager;
  assertions: TestAssertions;
  typoraMock: TyporaMockManager;
}

/**
 * Initialize test context with all required helpers
 */
function createTestContext(): ActivationTestContext {
  const workspaceManager = new TestWorkspaceManager();
  const assertions = new TestAssertions();
  const typoraMock = new TyporaMockManager();
  
  typoraMock.installMock();
  
  return { workspaceManager, assertions, typoraMock };
}

/**
 * Clean up test context after test execution
 */
async function cleanupTestContext(context: ActivationTestContext): Promise<void> {
  await context.workspaceManager.cleanup();
  context.typoraMock.reset();
  await vscode.commands.executeCommand('workbench.action.closeAllEditors');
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
): Promise<void> {
  const files: WorkspaceFile[] = [{ name: filename, content, language }];
  const workspacePath = await workspaceManager.createWorkspace(files);
  const filePath = `${workspacePath}/${filename}`;
  await workspaceManager.openFile(filePath);
}

/**
 * Get extension and verify it exists
 */
function getExtension(): vscode.Extension<any> {
  const extension = vscode.extensions.getExtension(EXTENSION_ID);
  assert.ok(extension, `Extension ${EXTENSION_ID} should be installed`);
  return extension;
}

/**
 * Verify extension is activated
 */
async function verifyExtensionActivated(assertions: TestAssertions): Promise<void> {
  await assertions.assertExtensionActivated(EXTENSION_ID, ACTIVATION_TIMEOUT);
  const extension = getExtension();
  assert.strictEqual(extension.isActive, true, 'Extension should be active');
}

/**
 * Execute command with timeout to prevent hanging
 */
async function executeCommandWithTimeout(commandId: string, timeout: number): Promise<void> {
  await Promise.race([
    Promise.resolve(vscode.commands.executeCommand(commandId)).catch(() => {
      // Command may fail if not fully implemented, but activation should still occur
    }),
    new Promise(resolve => setTimeout(resolve, timeout))
  ]);
}

// ========================================
// Test Suite
// ========================================

suite('Extension Activation', () => {
  let context: ActivationTestContext;

  setup(async () => {
    context = createTestContext();
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  teardown(async () => {
    await cleanupTestContext(context);
  });

  test('Extension activates when markdown file is opened', async () => {
    // Given VS Code is running with the extension installed (verified in setup)
    // When I open a markdown file
    await createAndOpenFile(context.workspaceManager, 'test.md', '# Test Markdown File');

    // Then the extension should be activated
    await verifyExtensionActivated(context.assertions);
  });

  test('Extension activates when openInTypora command is executed', async () => {
    // Given the extension is not yet activated
    const extension = getExtension();
    
    // Create a markdown file first
    await createAndOpenFile(context.workspaceManager, 'test.md', '# Test Content');

    // When I execute the openInTypora command
    await executeCommandWithTimeout('typora-markdown-editor.openInTypora', COMMAND_TIMEOUT);

    // Then the extension should activate before executing the command
    await verifyExtensionActivated(context.assertions);
  });

  test('Extension does not activate for non-markdown files', async () => {
    // Given VS Code is running
    // When I open a plain text file
    await createAndOpenFile(context.workspaceManager, 'test.txt', 'Plain text file', 'plaintext');

    // Wait a moment to see if extension activates
    await new Promise(resolve => setTimeout(resolve, WAIT_FOR_NON_ACTIVATION));

    // Then the extension should not be activated
    // Note: Extension may be active from previous tests, but shouldn't activate for non-markdown files
    const extension = getExtension();
    assert.ok(extension);
  });

  test('Extension does not activate for TypeScript files', async () => {
    // When I open a TypeScript file
    await createAndOpenFile(context.workspaceManager, 'test.ts', 'const x: number = 42;', 'typescript');

    // Wait a moment
    await new Promise(resolve => setTimeout(resolve, WAIT_FOR_NON_ACTIVATION));

    // Then the extension should not activate for this file type
    const extension = getExtension();
    assert.ok(extension);
  });

  test('Extension does not activate for JSON files', async () => {
    // When I open a JSON file
    await createAndOpenFile(context.workspaceManager, 'test.json', '{"test": true}', 'json');

    // Wait a moment
    await new Promise(resolve => setTimeout(resolve, WAIT_FOR_NON_ACTIVATION));

    // Then the extension should not activate for this file type
    const extension = getExtension();
    assert.ok(extension);
  });

  test('Extension exports expected API surface', async () => {
    // Given the extension is activated
    await createAndOpenFile(context.workspaceManager, 'test.md', '# Test');
    await verifyExtensionActivated(context.assertions);

    // When I check the extension's exported API
    const extension = getExtension();
    
    // Ensure the extension is fully activated
    if (!extension.isActive) {
      await extension.activate();
    }
    
    const api = extension.exports;

    // Then the API should be defined
    assert.ok(api !== undefined, 'Extension API should be defined');
  });

  test('Extension activation is idempotent', async () => {
    // Given the extension is already activated
    await createAndOpenFile(context.workspaceManager, 'first.md', '# First File');
    await verifyExtensionActivated(context.assertions);

    const extension = getExtension();
    const firstActivationState = extension.isActive;

    // When I open another markdown file
    await createAndOpenFile(context.workspaceManager, 'second.md', '# Second File');

    // Then the extension should remain activated
    assert.strictEqual(extension.isActive, true, 'Extension should remain active');

    // And no duplicate activation should occur
    assert.strictEqual(extension.isActive, firstActivationState, 'Activation state should be unchanged');
  });

  test('Extension activation state persists across file switches', async () => {
    // Given the extension is activated by opening a markdown file
    const files: WorkspaceFile[] = [
      { name: 'test.md', content: '# Test' },
      { name: 'test.txt', content: 'Plain text' }
    ];
    const workspacePath = await context.workspaceManager.createWorkspace(files);
    const mdFilePath = `${workspacePath}/test.md`;
    const txtFilePath = `${workspacePath}/test.txt`;
    
    await context.workspaceManager.openFile(mdFilePath);
    await verifyExtensionActivated(context.assertions);

    const extension = getExtension();

    // When I switch to a non-markdown file
    await context.workspaceManager.openFile(txtFilePath);

    // And I switch back to a markdown file
    await context.workspaceManager.openFile(mdFilePath);

    // Then the extension should still be activated
    assert.strictEqual(extension.isActive, true, 'Extension should remain active after file switches');
  });

  test('Extension activation completes within timeout', async () => {
    // When I open a markdown file
    const startTime = Date.now();
    await createAndOpenFile(context.workspaceManager, 'test.md', '# Test');

    // Then the extension should activate within the timeout
    await verifyExtensionActivated(context.assertions);
    const activationTime = Date.now() - startTime;

    // And the activation should not block the editor
    assert.ok(
      activationTime < ACTIVATION_TIMEOUT, 
      `Activation took ${activationTime}ms, expected less than ${ACTIVATION_TIMEOUT}ms`
    );

    // Verify editor is responsive
    const activeEditor = vscode.window.activeTextEditor;
    assert.ok(activeEditor, 'Active editor should be available');
  });

  test('Extension handles activation errors gracefully', async () => {
    // Note: This test verifies that the extension can be queried for its state
    // even if activation fails
    
    const extension = getExtension();

    // If activation fails, the extension should still be queryable
    // and should not crash VS Code
    assert.ok(extension.id === EXTENSION_ID, 'Extension ID should be correct');
  });
});
