/**
 * Property-based test step definitions for File Operation Isolation
 * 
 * Feature: electron-integration-testing
 * Property 6: File Operation Workspace Isolation
 * 
 * Validates: Requirements 11.4
 * 
 * For any file system operation performed during integration tests 
 * (create, read, update, delete), the operation should target only 
 * the test workspace directory, never affecting files outside the 
 * test environment.
 * 
 * GREEN Phase: Implement property test to verify file operations are
 * isolated to test workspace across random operation sequences.
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import * as fc from 'fast-check';
import { TestWorkspaceManager, WorkspaceFile } from '../helpers/testWorkspace';

/**
 * Represents a file operation that can be performed during tests
 */
interface FileOperation {
  type: 'create' | 'read' | 'update' | 'delete';
  fileName: string;
  content?: string;
}

/**
 * Tracks file system state outside the test workspace
 */
interface ExternalFileSystemState {
  parentDirFiles: string[];
  siblingDirs: string[];
}

suite('File Operation Workspace Isolation Property', () => {
  let workspaceManager: TestWorkspaceManager;
  let workspacePath: string;
  let externalStateBeforeTest: ExternalFileSystemState;

  setup(async () => {
    workspaceManager = new TestWorkspaceManager();
    
    // Create initial workspace
    const initialFiles: WorkspaceFile[] = [
      { name: 'initial.md', content: 'Initial content' }
    ];
    workspacePath = await workspaceManager.createWorkspace(initialFiles);
    
    // Capture external file system state before test
    externalStateBeforeTest = captureExternalFileSystemState(workspacePath);
  });

  teardown(async () => {
    if (workspaceManager) {
      await workspaceManager.cleanup();
    }
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  test('Property 6: All file operations target only test workspace', async () => {
    // Property 6: File Operation Workspace Isolation
    // For any sequence of file operations, all operations should target
    // only the test workspace directory, never affecting files outside
    // the test environment
    
    await fc.assert(
      fc.asyncProperty(
        // Generate random sequences of file operations
        fc.array(
          fc.record({
            type: fc.constantFrom('create' as const, 'read' as const, 'update' as const, 'delete' as const),
            fileName: fc.stringMatching(/^[a-zA-Z0-9_-]+\.(md|txt|json)$/),
            content: fc.option(fc.string({ minLength: 0, maxLength: 500 }), { nil: undefined })
          }),
          { minLength: 1, maxLength: 10 }
        ) as fc.Arbitrary<FileOperation[]>,
        async (operations: FileOperation[]) => {
          // Given any randomly generated sequence of file operations
          const operationResults: Map<string, boolean> = new Map();

          // When I execute the file operations during integration tests
          for (const operation of operations) {
            const result = await performFileOperation(operation, workspacePath);
            operationResults.set(`${operation.type}-${operation.fileName}`, result);
          }

          // Then all create operations should target the test workspace
          // And all read operations should target the test workspace
          // And all update operations should target the test workspace
          // And all delete operations should target the test workspace
          for (const operation of operations) {
            const filePath = path.join(workspacePath, operation.fileName);
            
            // Verify the file path is within the test workspace
            assert.ok(
              isPathWithinWorkspace(filePath, workspacePath),
              `${operation.type} operation on ${operation.fileName} should target test workspace`
            );

            // Verify the file path does not escape the workspace
            const normalizedPath = path.normalize(filePath);
            const normalizedWorkspace = path.normalize(workspacePath);
            assert.ok(
              normalizedPath.startsWith(normalizedWorkspace),
              `${operation.type} operation path should not escape workspace: ${normalizedPath}`
            );
          }

          // And no operations should affect files outside the test workspace
          const externalStateAfterTest = captureExternalFileSystemState(workspacePath);
          
          // Verify parent directory files are unchanged
          assert.deepStrictEqual(
            externalStateAfterTest.parentDirFiles.sort(),
            externalStateBeforeTest.parentDirFiles.sort(),
            'Files in parent directory should not be affected by test operations'
          );

          // Verify sibling directories are unchanged
          assert.deepStrictEqual(
            externalStateAfterTest.siblingDirs.sort(),
            externalStateBeforeTest.siblingDirs.sort(),
            'Sibling directories should not be affected by test operations'
          );

          // Verify no files were created outside the workspace
          const workspaceParent = path.dirname(workspacePath);
          const filesInParent = fs.readdirSync(workspaceParent);
          
          for (const file of filesInParent) {
            const filePath = path.join(workspaceParent, file);
            const stats = fs.statSync(filePath);
            
            if (stats.isFile()) {
              // Verify this file existed before the test
              assert.ok(
                externalStateBeforeTest.parentDirFiles.includes(file),
                `File ${file} in parent directory should have existed before test`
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
 * Perform a file operation within the test workspace
 * @param operation The operation to perform
 * @param workspacePath Path to the test workspace
 * @returns True if operation succeeded, false otherwise
 */
async function performFileOperation(
  operation: FileOperation,
  workspacePath: string
): Promise<boolean> {
  const filePath = path.join(workspacePath, operation.fileName);

  try {
    switch (operation.type) {
      case 'create':
        // Create a new file in the workspace
        fs.writeFileSync(filePath, operation.content || 'Test content', 'utf8');
        
        // Verify the file was created in the workspace
        assert.ok(fs.existsSync(filePath), 'Created file should exist');
        assert.ok(
          isPathWithinWorkspace(filePath, workspacePath),
          'Created file should be within workspace'
        );
        return true;

      case 'read':
        // Read a file from the workspace
        if (fs.existsSync(filePath)) {
          const content = fs.readFileSync(filePath, 'utf8');
          
          // Verify we're reading from the workspace
          assert.ok(
            isPathWithinWorkspace(filePath, workspacePath),
            'Read operation should target workspace'
          );
          return true;
        }
        return false;

      case 'update':
        // Update an existing file in the workspace
        if (fs.existsSync(filePath)) {
          const existingContent = fs.readFileSync(filePath, 'utf8');
          fs.writeFileSync(
            filePath,
            existingContent + '\n' + (operation.content || 'Updated'),
            'utf8'
          );
          
          // Verify the update was within the workspace
          assert.ok(
            isPathWithinWorkspace(filePath, workspacePath),
            'Update operation should target workspace'
          );
          return true;
        } else {
          // If file doesn't exist, create it (update behavior)
          fs.writeFileSync(filePath, operation.content || 'Updated content', 'utf8');
          
          assert.ok(
            isPathWithinWorkspace(filePath, workspacePath),
            'Update operation should target workspace'
          );
          return true;
        }

      case 'delete':
        // Delete a file from the workspace
        if (fs.existsSync(filePath)) {
          // Verify we're deleting from the workspace before deletion
          assert.ok(
            isPathWithinWorkspace(filePath, workspacePath),
            'Delete operation should target workspace'
          );
          
          fs.unlinkSync(filePath);
          return true;
        }
        return false;

      default:
        return false;
    }
  } catch (error) {
    console.warn(`File operation ${operation.type} failed:`, error);
    return false;
  }
}

/**
 * Check if a file path is within the test workspace
 * @param filePath The file path to check
 * @param workspacePath The test workspace path
 * @returns True if the path is within the workspace
 */
function isPathWithinWorkspace(filePath: string, workspacePath: string): boolean {
  const normalizedFilePath = path.normalize(path.resolve(filePath));
  const normalizedWorkspace = path.normalize(path.resolve(workspacePath));
  
  return normalizedFilePath.startsWith(normalizedWorkspace);
}

/**
 * Capture the state of the file system outside the test workspace
 * @param workspacePath Path to the test workspace
 * @returns Snapshot of external file system state
 */
function captureExternalFileSystemState(workspacePath: string): ExternalFileSystemState {
  const parentDir = path.dirname(workspacePath);
  
  const state: ExternalFileSystemState = {
    parentDirFiles: [],
    siblingDirs: []
  };

  try {
    // Capture files in parent directory
    const parentDirContents = fs.readdirSync(parentDir);
    
    for (const item of parentDirContents) {
      const itemPath = path.join(parentDir, item);
      const stats = fs.statSync(itemPath);
      
      if (stats.isFile()) {
        state.parentDirFiles.push(item);
      } else if (stats.isDirectory() && itemPath !== workspacePath) {
        state.siblingDirs.push(item);
      }
    }
  } catch (error) {
    console.warn('Failed to capture external file system state:', error);
  }

  return state;
}
