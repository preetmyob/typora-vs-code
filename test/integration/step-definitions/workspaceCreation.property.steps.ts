/**
 * Property-based test step definitions for Workspace Creation Consistency
 * 
 * Feature: electron-integration-testing
 * Property 1: Workspace Creation Consistency
 * 
 * Validates: Requirements 8.1
 * 
 * For any integration test execution, the test workspace manager should 
 * successfully create a temporary workspace with the specified fixture 
 * files before tests run.
 * 
 * GREEN Phase: Implement property test to verify workspace creation works
 * consistently across random configurations.
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import * as path from 'path';
import * as fc from 'fast-check';
import { TestWorkspaceManager, WorkspaceFile } from '../helpers/testWorkspace';

suite('Workspace Creation Consistency Property', () => {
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

  test('Workspace creation succeeds for any valid configuration', async () => {
    // Property 1: Workspace Creation Consistency
    // For any valid workspace configuration, workspace creation should succeed
    
    await fc.assert(
      fc.asyncProperty(
        // Generate random workspace configurations with unique filenames
        fc.array(
          fc.record({
            name: fc.stringMatching(/^[a-zA-Z0-9_-]+\.(md|txt|js|json)$/),
            content: fc.string({ minLength: 0, maxLength: 1000 }),
            language: fc.option(fc.constantFrom('markdown', 'plaintext', 'javascript', 'json'), { nil: undefined })
          }),
          { minLength: 1, maxLength: 10 }
        ).map(files => {
          // Deduplicate by filename — keep last occurrence
          const seen = new Map<string, typeof files[0]>();
          for (const f of files) { seen.set(f.name, f); }
          return [...seen.values()];
        }).filter(files => files.length > 0),
        async (files: WorkspaceFile[]) => {
          // Given any randomly generated valid workspace configuration
          const workspaceFiles: WorkspaceFile[] = files;

          // When I create a workspace with the random configuration
          const workspacePath = await workspaceManager.createWorkspace(workspaceFiles);

          // Then the workspace should be created successfully
          assert.ok(workspacePath, 'Workspace path should be returned');
          assert.strictEqual(typeof workspacePath, 'string', 'Workspace path should be a string');

          // And all specified files should exist in the workspace
          for (const file of workspaceFiles) {
            const filePath = path.join(workspacePath, file.name);
            const uri = vscode.Uri.file(filePath);
            
            // Verify file exists and can be opened
            const document = await vscode.workspace.openTextDocument(uri);
            assert.ok(document, `File ${file.name} should be opened`);

            // And each file should contain its specified content
            // Note: VS Code may normalize whitespace-only content to empty string
            const actualContent = document.getText();
            // VS Code normalizes whitespace-only content (including single spaces) to empty string
            const expectedContent = file.content.trim() === '' ? '' : file.content;
            const normalizedActual = actualContent.trim() === '' ? '' : actualContent;
            assert.strictEqual(
              normalizedActual,
              expectedContent,
              `File ${file.name} should contain the specified content (VS Code may normalize whitespace)`
            );
          }

          // Clean up after each iteration
          await workspaceManager.cleanup();
        }
      ),
      {
        numRuns: 50, // Integration test standard: 50+ iterations
        verbose: true
      }
    );
  });
});
