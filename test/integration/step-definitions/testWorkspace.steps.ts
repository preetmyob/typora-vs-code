/**
 * Step definitions for Test Workspace Manager
 * 
 * These step definitions test the TestWorkspaceManager helper utility
 * that manages temporary test workspaces for integration tests.
 * 
 * Requirements: 8.1, 8.2, 11.4
 * 
 * GREEN Phase: Tests should now pass with TestWorkspaceManager implementation
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import * as path from 'path';
import { TestWorkspaceManager, WorkspaceFile } from '../helpers/testWorkspace';

suite('Test Workspace Manager', () => {
  let workspaceManager: TestWorkspaceManager;
  let workspacePath: string;
  let testFiles: WorkspaceFile[];
  let editor: vscode.TextEditor | undefined;

  setup(() => {
    workspaceManager = new TestWorkspaceManager();
    workspacePath = '';
    testFiles = [];
    editor = undefined;
  });

  teardown(async () => {
    if (workspaceManager) {
      await workspaceManager.cleanup();
    }
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  test('Create workspace with fixture files', async () => {
    // Given I have a list of workspace files to create
    testFiles = [
      { name: 'test1.md', content: '# Test File 1' },
      { name: 'test2.md', content: '# Test File 2', language: 'markdown' }
    ];

    // When I create a workspace with those files
    workspacePath = await workspaceManager.createWorkspace(testFiles);

    // Then the workspace should be created successfully
    assert.ok(workspacePath);
    assert.strictEqual(typeof workspacePath, 'string');

    // And all specified files should exist in the workspace
    for (const file of testFiles) {
      const filePath = path.join(workspacePath, file.name);
      const uri = vscode.Uri.file(filePath);
      const document = await vscode.workspace.openTextDocument(uri);
      assert.ok(document);
      assert.strictEqual(document.getText(), file.content);
    }
  });

  test('Open file in VS Code editor', async () => {
    // Given a workspace has been created with a file
    testFiles = [{ name: 'test.md', content: '# Test Content' }];
    workspacePath = await workspaceManager.createWorkspace(testFiles);
    assert.ok(workspacePath);

    // When I open the file in the editor
    const filePath = path.join(workspacePath, testFiles[0].name);
    editor = await workspaceManager.openFile(filePath);

    // Then the file should be opened in VS Code
    assert.ok(editor);
    assert.ok(editor.document);

    // And the editor should show the file content
    assert.strictEqual(editor.document.getText(), testFiles[0].content);
  });

  test('Clean up workspace after tests', async () => {
    // Given a workspace has been created with test files
    testFiles = [
      { name: 'temp1.md', content: 'Temporary content 1' },
      { name: 'temp2.md', content: 'Temporary content 2' }
    ];
    workspacePath = await workspaceManager.createWorkspace(testFiles);
    assert.ok(workspacePath);

    // When I clean up the workspace
    await workspaceManager.cleanup();

    // Then all temporary test files should be removed
    const editors = vscode.window.visibleTextEditors;
    const workspaceFiles = editors.filter(e => 
      e.document.uri.fsPath.includes(workspacePath)
    );
    assert.strictEqual(workspaceFiles.length, 0);
  });

  test('Get fixture file path', () => {
    // When I request the path for a fixture file
    const fixturePath = workspaceManager.getFixturePath('sample.md');

    // Then the correct absolute path should be returned
    assert.ok(fixturePath);
    assert.ok(path.isAbsolute(fixturePath));

    // And the path should point to the fixtures directory
    assert.ok(fixturePath.includes('fixtures'));
    assert.ok(fixturePath.includes('sample.md'));
  });

  test('Create workspace with multiple files', async () => {
    // Given I have multiple files with different content
    testFiles = [
      { name: 'file1.md', content: 'Content 1' },
      { name: 'file2.md', content: 'Content 2' },
      { name: 'file3.txt', content: 'Content 3', language: 'plaintext' }
    ];

    // When I create a workspace with all files
    workspacePath = await workspaceManager.createWorkspace(testFiles);

    // Then all files should be created successfully
    assert.ok(workspacePath);

    // And each file should contain its specified content
    for (const file of testFiles) {
      const filePath = path.join(workspacePath, file.name);
      const document = await vscode.workspace.openTextDocument(filePath);
      assert.strictEqual(document.getText(), file.content);
    }
  });

  test('Handle workspace creation failure gracefully', async () => {
    // Given invalid workspace configuration (empty file name)
    testFiles = [{ name: '', content: 'Invalid file' }];

    // When I attempt to create a workspace
    let creationError: Error | undefined;
    try {
      workspacePath = await workspaceManager.createWorkspace(testFiles);
    } catch (error) {
      creationError = error as Error;
    }

    // Then the creation should fail with a clear error message
    assert.ok(creationError);
    assert.ok(creationError.message);
  });

  test('Ensure workspace isolation between tests', async () => {
    // Given a workspace was created in a previous test
    const previousFiles = [{ name: 'previous.md', content: 'Previous test file' }];
    const firstWorkspacePath = await workspaceManager.createWorkspace(previousFiles);
    assert.ok(firstWorkspacePath);
    await workspaceManager.cleanup();

    // When I create a new workspace for the current test
    const currentFiles = [{ name: 'current.md', content: 'Current test file' }];
    const secondWorkspacePath = await workspaceManager.createWorkspace(currentFiles);

    // Then the new workspace should not contain files from the previous test
    const currentFilePath = path.join(secondWorkspacePath, 'current.md');
    const previousFilePath = path.join(secondWorkspacePath, 'previous.md');

    // Current file should exist
    const currentDoc = await vscode.workspace.openTextDocument(currentFilePath);
    assert.ok(currentDoc);

    // Previous file should not exist in new workspace
    let previousFileError: Error | undefined;
    try {
      await vscode.workspace.openTextDocument(previousFilePath);
    } catch (error) {
      previousFileError = error as Error;
    }
    assert.ok(previousFileError, 'Previous test file should not exist in new workspace');

    // And the workspace should start with a clean state
    assert.ok(secondWorkspacePath);
    assert.notStrictEqual(secondWorkspacePath, firstWorkspacePath);
  });
});
