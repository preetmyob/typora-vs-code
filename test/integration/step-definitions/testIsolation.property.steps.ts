/**
 * Property-based test step definitions for Test Isolation
 * 
 * Feature: electron-integration-testing
 * Property 3: Test Isolation
 * 
 * Validates: Requirements 8.4
 * 
 * For any sequence of integration tests, each test should start with a 
 * clean workspace state, ensuring that modifications made by previous 
 * tests do not affect subsequent test execution.
 * 
 * GREEN Phase: Implement property test to verify test isolation works
 * consistently across random test sequences.
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import * as fc from 'fast-check';
import { TestWorkspaceManager, WorkspaceFile } from '../helpers/testWorkspace';

/**
 * Represents a test operation that modifies workspace state
 */
interface TestOperation {
  type: 'create' | 'modify' | 'delete';
  fileName: string;
  content?: string;
}

/**
 * Captures the state of a workspace at a point in time
 */
interface WorkspaceState {
  fileCount: number;
  fileNames: string[];
  fileContents: Map<string, string>;
  openEditors: number;
}

suite('Test Isolation Property', () => {
  let workspaceManager: TestWorkspaceManager;

  setup(() => {
    workspaceManager = new TestWorkspaceManager();
  });

  teardown(async () => {
    if (workspaceManager) {
      await workspaceManager.cleanup();
    }
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  test('Property 3: Each test in a random sequence starts with clean state', async () => {
    // Property 3: Test Isolation
    // For any sequence of test operations, each test should start with
    // a clean workspace state, ensuring previous test modifications don't
    // affect subsequent test execution
    
    await fc.assert(
      fc.asyncProperty(
        // Generate random sequences of test operations
        fc.array(
          fc.record({
            type: fc.constantFrom('create' as const, 'modify' as const, 'delete' as const),
            fileName: fc.stringMatching(/^test-[a-z0-9]+\.(md|txt)$/),
            content: fc.option(fc.string({ minLength: 0, maxLength: 500 }), { nil: undefined })
          }),
          { minLength: 2, maxLength: 5 }
        ) as fc.Arbitrary<TestOperation[]>,
        async (operations: TestOperation[]) => {
          // Given any randomly generated sequence of test operations
          const initialFiles: WorkspaceFile[] = [
            { name: 'initial.md', content: 'Initial content' }
          ];

          // Track workspace states at the start of each test iteration
          const workspaceStatesAtStart: WorkspaceState[] = [];

          // When I execute the test sequence
          for (let i = 0; i < operations.length; i++) {
            // Each test iteration starts by creating a fresh workspace
            const workspacePath = await workspaceManager.createWorkspace(initialFiles);

            // Then each test should start with a clean workspace
            const stateAtStart = await captureWorkspaceState(workspacePath);
            workspaceStatesAtStart.push(stateAtStart);

            // Verify the workspace starts in the expected initial state
            assert.strictEqual(
              stateAtStart.fileCount,
              initialFiles.length,
              `Test ${i}: Should start with ${initialFiles.length} file(s)`
            );

            assert.strictEqual(
              stateAtStart.openEditors,
              0,
              `Test ${i}: Should start with no open editors`
            );

            // Simulate test operations that modify workspace state
            await performTestOperation(operations[i], workspacePath);

            // Verify modifications were made (to ensure cleanup is actually needed)
            const stateAfterOperation = await captureWorkspaceState(workspacePath);
            
            // The state should have changed after the operation
            // (unless it was a delete operation on a non-existent file)
            if (operations[i].type === 'create' || operations[i].type === 'modify') {
              assert.notStrictEqual(
                JSON.stringify(stateAfterOperation),
                JSON.stringify(stateAtStart),
                `Test ${i}: Workspace state should change after ${operations[i].type} operation`
              );
            }

            // Clean up after this test iteration
            await workspaceManager.cleanup();

            // Verify cleanup was successful
            const editorsAfterCleanup = vscode.window.visibleTextEditors.length;
            assert.strictEqual(
              editorsAfterCleanup,
              0,
              `Test ${i}: All editors should be closed after cleanup`
            );
          }

          // And modifications from previous tests should not be visible
          // And workspace state should be identical at each test start
          // Verify all tests started with identical workspace state
          for (let i = 1; i < workspaceStatesAtStart.length; i++) {
            const previousState = workspaceStatesAtStart[i - 1];
            const currentState = workspaceStatesAtStart[i];

            assert.strictEqual(
              currentState.fileCount,
              previousState.fileCount,
              `Test ${i}: File count should match previous test start`
            );

            assert.strictEqual(
              currentState.openEditors,
              previousState.openEditors,
              `Test ${i}: Open editor count should match previous test start`
            );

            assert.deepStrictEqual(
              currentState.fileNames.sort(),
              previousState.fileNames.sort(),
              `Test ${i}: File names should match previous test start`
            );

            // Verify file contents are identical
            for (const fileName of currentState.fileNames) {
              const previousContent = previousState.fileContents.get(fileName);
              const currentContent = currentState.fileContents.get(fileName);
              
              assert.strictEqual(
                currentContent,
                previousContent,
                `Test ${i}: Content of ${fileName} should match previous test start`
              );
            }
          }
        }
      ),
      {
        numRuns: 50, // Integration test standard: 50+ iterations
        verbose: true
      }
    );
  });
});

/**
 * Capture the current state of a workspace
 * @param workspacePath Path to the workspace
 * @returns Snapshot of the workspace state
 */
async function captureWorkspaceState(workspacePath: string): Promise<WorkspaceState> {
  const fs = require('fs');
  const path = require('path');

  const state: WorkspaceState = {
    fileCount: 0,
    fileNames: [],
    fileContents: new Map(),
    openEditors: vscode.window.visibleTextEditors.length
  };

  // Check if workspace directory exists
  if (!fs.existsSync(workspacePath)) {
    return state;
  }

  // Read all files in the workspace
  const files = fs.readdirSync(workspacePath);
  state.fileCount = files.length;
  state.fileNames = files;

  // Capture content of each file
  for (const fileName of files) {
    const filePath = path.join(workspacePath, fileName);
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      state.fileContents.set(fileName, content);
    } catch (error) {
      // File might be a directory or unreadable
      console.warn(`Could not read file ${fileName}:`, error);
    }
  }

  return state;
}

/**
 * Perform a test operation that modifies workspace state
 * @param operation The operation to perform
 * @param workspacePath Path to the workspace
 */
async function performTestOperation(
  operation: TestOperation,
  workspacePath: string
): Promise<void> {
  const fs = require('fs');
  const path = require('path');
  const filePath = path.join(workspacePath, operation.fileName);

  switch (operation.type) {
    case 'create':
      // Create a new file
      fs.writeFileSync(filePath, operation.content || 'Test content', 'utf8');
      break;

    case 'modify':
      // Modify an existing file (or create if it doesn't exist)
      if (fs.existsSync(filePath)) {
        const existingContent = fs.readFileSync(filePath, 'utf8');
        fs.writeFileSync(
          filePath,
          existingContent + '\n' + (operation.content || 'Modified'),
          'utf8'
        );
      } else {
        // If file doesn't exist, create it
        fs.writeFileSync(filePath, operation.content || 'Modified content', 'utf8');
      }
      break;

    case 'delete':
      // Delete a file if it exists
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      break;
  }
}
