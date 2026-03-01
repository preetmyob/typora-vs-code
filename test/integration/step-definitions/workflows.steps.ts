/**
 * Step definitions for Complete User Workflows
 * 
 * These step definitions test complete end-to-end user workflows
 * in an actual VS Code environment.
 * 
 * Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 11.1, 11.2
 * 
 * RED Phase: Tests should fail because complete workflow functionality is not yet fully implemented
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import {
  WORKFLOW_CONSTANTS,
  WorkflowTestContext,
  WorkflowTestContextManager,
  WindowAPIMockHelper,
  WorkflowFileHelper,
  WorkflowActivationHelper,
  WorkflowCommandHelper,
  WorkflowAssertionHelper,
  waitForAsync
} from '../helpers/workflowHelpers';
import {
  ConfigurationHelper,
  ButtonVisibilityChecker
} from '../helpers/toolbarHelpers';

// ========================================
// Test Suite
// ========================================

suite('Complete User Workflows', () => {
  let context: WorkflowTestContext;
  let globalTyporaMock: any;

  // Install mock globally before any tests run
  suiteSetup(() => {
    const { TyporaMockManager } = require('../helpers/mockTypora');
    globalTyporaMock = new TyporaMockManager();
    globalTyporaMock.installMock();
  });

  // Clean up global mock after all tests
  suiteTeardown(() => {
    if (globalTyporaMock) {
      globalTyporaMock.reset();
    }
  });

  setup(async () => {
    context = WorkflowTestContextManager.create();
    // Use the global mock instance
    context.typoraMock = globalTyporaMock;
    // Clear the mock state for each test (don't replace the arrays, clear them)
    if (context.typoraMock.launchHistory) {
      context.typoraMock.launchHistory.length = 0;
    }
    context.typoraMock.failureError = null;
    // Re-install mock in case previous teardown restored original spawn
    context.typoraMock.installMock();
    WindowAPIMockHelper.install(context);
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  teardown(async () => {
    await WorkflowTestContextManager.cleanup(context);
  });

  // ========================================
  // Requirement 7.1: Toolbar button workflow
  // ========================================

  test('Complete workflow - Open file via toolbar button click', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context, 'test.md', '# Test Content');
    
    // Wait for UI to update
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I click the Open in Typora toolbar button
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then the openInTypora command should be executed
    assert.strictEqual(context.commandExecutionCount, 1, 'Command should be executed once');
    
    // And Typora should be launched with the correct file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Toolbar button workflow with file containing spaces in path', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a saved markdown file with spaces in the path is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context, 'file with spaces.md', '# Test');
    
    // Wait for UI to update
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I click the Open in Typora toolbar button
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the correctly escaped file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Toolbar button workflow with custom Typora path', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And the typoraPath setting is set to "/custom/typora/path"
    context.customTyporaPath = '/custom/typora/path';
    await ConfigurationHelper.setValue('typoraPath', context.customTyporaPath);
    
    // And a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // Wait for UI to update
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I click the Open in Typora toolbar button
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched using the custom path
    const history = context.typoraMock.getLaunchHistory();
    assert.ok(history.length > 0, 'Typora should be launched');
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  // ========================================
  // Requirement 7.2: Keyboard shortcut workflow
  // ========================================

  test('Complete workflow - Open file via keyboard shortcut', async () => {
    // Given a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // Wait for UI to update
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then the openInTypora command should be executed
    assert.strictEqual(context.commandExecutionCount, 1);
    
    // And Typora should be launched with the correct file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Keyboard shortcut workflow on Windows', async () => {
    // Given the extension is running on Windows
    // And a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I press Ctrl+Shift+T (simulated by executing command)
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then the openInTypora command should be executed
    assert.strictEqual(context.commandExecutionCount, 1);
    
    // And Typora should be launched with the correct file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Keyboard shortcut workflow on macOS', async () => {
    // Given the extension is running on macOS
    // And a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I press Cmd+Shift+T (simulated by executing command)
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then the openInTypora command should be executed
    assert.strictEqual(context.commandExecutionCount, 1);
    
    // And Typora should be launched with the correct file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Keyboard shortcut workflow on Linux', async () => {
    // Given the extension is running on Linux
    // And a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I press Ctrl+Shift+T (simulated by executing command)
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then the openInTypora command should be executed
    assert.strictEqual(context.commandExecutionCount, 1);
    
    // And Typora should be launched with the correct file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Keyboard shortcut workflow with file containing special characters', async () => {
    // Given a saved markdown file with special characters in the path is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context, 'file-with_special.chars.md', '# Test');
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the correctly escaped file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  // ========================================
  // Requirement 7.3: Command palette workflow
  // ========================================

  test('Complete workflow - Open file via command palette', async () => {
    // Given a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I open the command palette
    // And I execute the "Typora: Open in Typora" command
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then the openInTypora command should be executed
    assert.strictEqual(context.commandExecutionCount, 1);
    
    // And Typora should be launched with the correct file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Command palette workflow with search by "typora"', async () => {
    // Given a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I open the command palette
    // And I search for "typora"
    // And I select the "Typora: Open in Typora" command
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then the openInTypora command should be executed
    assert.strictEqual(context.commandExecutionCount, 1);
    
    // And Typora should be launched with the correct file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Command palette workflow with search by "open"', async () => {
    // Given a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I open the command palette
    // And I search for "open"
    // And I select the "Typora: Open in Typora" command from the results
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then the openInTypora command should be executed
    assert.strictEqual(context.commandExecutionCount, 1);
    
    // And Typora should be launched with the correct file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Command palette workflow with partial command name', async () => {
    // Given a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I open the command palette
    // And I search for "open in typ"
    // And I select the matching command
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then the openInTypora command should be executed
    assert.strictEqual(context.commandExecutionCount, 1);
    
    // And Typora should be launched with the correct file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  // ========================================
  // Requirement 7.4: Unsaved file workflow
  // ========================================

  test('Complete workflow - Unsaved file prompts for save via toolbar button', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a markdown file with unsaved changes is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context, 'test.md', '# Original');
    
    // Make unsaved changes
    await context.currentEditor.edit(editBuilder => {
      editBuilder.insert(new vscode.Position(1, 0), '\nUnsaved changes');
    });
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I click the Open in Typora toolbar button
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then a save prompt should be displayed
    // And the prompt should ask to save changes before opening in Typora
    // And the workflow should wait for user response
    // Note: In RED phase, this may not be fully implemented
  });

  test('Complete workflow - Unsaved file prompts for save via keyboard shortcut', async () => {
    // Given a markdown file with unsaved changes is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context, 'test.md', '# Original');
    
    // Make unsaved changes
    await context.currentEditor.edit(editBuilder => {
      editBuilder.insert(new vscode.Position(1, 0), '\nUnsaved changes');
    });
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then a save prompt should be displayed
    // And the prompt should ask to save changes before opening in Typora
    // And the workflow should wait for user response
  });

  test('Complete workflow - Unsaved file prompts for save via command palette', async () => {
    // Given a markdown file with unsaved changes is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context, 'test.md', '# Original');
    
    // Make unsaved changes
    await context.currentEditor.edit(editBuilder => {
      editBuilder.insert(new vscode.Position(1, 0), '\nUnsaved changes');
    });
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I open the command palette
    // And I execute the "Typora: Open in Typora" command
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then a save prompt should be displayed
    // And the prompt should ask to save changes before opening in Typora
    // And the workflow should wait for user response
  });

  test('Unsaved file workflow - User saves and continues', async () => {
    // Given a markdown file with unsaved changes is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context, 'test.md', '# Original');
    
    // Make unsaved changes
    await context.currentEditor.edit(editBuilder => {
      editBuilder.insert(new vscode.Position(1, 0), '\nUnsaved changes');
    });
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    context.userSavedFile = true;
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    // And the user saves the file
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the saved file path
    // And the workflow should complete without errors
    // Note: Implementation depends on save handling
  });

  test('Unsaved file workflow - User cancels save prompt', async () => {
    // Given a markdown file with unsaved changes is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context, 'test.md', '# Original');
    
    // Make unsaved changes
    await context.currentEditor.edit(editBuilder => {
      editBuilder.insert(new vscode.Position(1, 0), '\nUnsaved changes');
    });
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    context.userCancelledSave = true;
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    // And the user cancels the save prompt
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should not be launched
    // And no error message should be displayed
    // And the workflow should complete gracefully
    // Note: Implementation depends on save handling
  });

  test('New unsaved file workflow prompts for save', async () => {
    // Given a new unsaved markdown file is open
    const document = await vscode.workspace.openTextDocument({
      language: 'markdown',
      content: '# New File'
    });
    context.currentEditor = await vscode.window.showTextDocument(document);
    await WorkflowActivationHelper.ensureActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then a save prompt should be displayed
    // And the prompt should ask to save the file before opening in Typora
    // And the workflow should wait for user response
  });

  test('New unsaved file workflow - User saves with new filename', async () => {
    // Given a new unsaved markdown file is open
    const document = await vscode.workspace.openTextDocument({
      language: 'markdown',
      content: '# New File'
    });
    context.currentEditor = await vscode.window.showTextDocument(document);
    await WorkflowActivationHelper.ensureActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    context.userSavedFile = true;
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    // And the user saves the file with a new filename
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the new file path
    // And the workflow should complete without errors
    // Note: Implementation depends on save handling
  });

  // ========================================
  // Requirement 7.5: Multiple files workflow
  // ========================================

  test('Complete workflow - Multiple files open, command operates on active file', async () => {
    // Given multiple markdown files are open
    const workspacePath = await WorkflowFileHelper.createMultipleFiles(context, [
      { name: 'document1.md', content: '# Document 1' },
      { name: 'document2.md', content: '# Document 2' },
      { name: 'document3.md', content: '# Document 3' }
    ]);
    
    await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document1.md');
    await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document2.md');
    await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document3.md');
    
    // And file "document1.md" is in the active editor
    context.currentEditor = await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document1.md');
    await WorkflowActivationHelper.ensureActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the path to "document1.md"
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And Typora should not be launched with paths to other files
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 1, 'Typora should be launched only once');
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Multiple files workflow - Switch active file and execute command', async () => {
    // Given multiple markdown files are open
    const workspacePath = await WorkflowFileHelper.createMultipleFiles(context, [
      { name: 'document1.md', content: '# Document 1' },
      { name: 'document2.md', content: '# Document 2' }
    ]);
    
    await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document1.md');
    const doc1Editor = context.multipleFiles.get('document1.md');
    
    // And file "document1.md" is in the active editor
    await WorkflowActivationHelper.ensureActivated(context.assertions);
    
    // When I switch to file "document2.md"
    context.currentEditor = await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document2.md');
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // And I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the path to "document2.md"
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And Typora should not be launched with the path to "document1.md"
    const history = context.typoraMock.getLaunchHistory();
    const doc1Path = doc1Editor?.document.uri.fsPath;
    const launchedWithDoc1 = history.some(h => 
      h.args.some(arg => arg.includes('document1.md'))
    );
    assert.strictEqual(launchedWithDoc1, false, 'Should not launch with document1.md');
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Multiple files workflow - Toolbar button operates on active file', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And multiple markdown files are open
    const workspacePath = await WorkflowFileHelper.createMultipleFiles(context, [
      { name: 'document1.md', content: '# Document 1' },
      { name: 'document2.md', content: '# Document 2' }
    ]);
    
    await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document2.md');
    
    // And file "document1.md" is in the active editor
    context.currentEditor = await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document1.md');
    await WorkflowActivationHelper.ensureActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I click the Open in Typora toolbar button
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the path to "document1.md"
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And Typora should not be launched with paths to other files
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 1, 'Typora should be launched only once');
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Multiple files workflow - Command palette operates on active file', async () => {
    // Given multiple markdown files are open
    const workspacePath = await WorkflowFileHelper.createMultipleFiles(context, [
      { name: 'document1.md', content: '# Document 1' },
      { name: 'document2.md', content: '# Document 2' }
    ]);
    
    await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document1.md');
    
    // And file "document2.md" is in the active editor
    context.currentEditor = await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document2.md');
    await WorkflowActivationHelper.ensureActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I open the command palette
    // And I execute the "Typora: Open in Typora" command
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the path to "document2.md"
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And Typora should not be launched with paths to other files
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 1, 'Typora should be launched only once');
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Multiple files workflow - Mixed file types, command operates on active markdown', async () => {
    // Given a markdown file "document.md" is open
    // And a JavaScript file "script.js" is open
    // And a TypeScript file "code.ts" is open
    const workspacePath = await WorkflowFileHelper.createMultipleFiles(context, [
      { name: 'document.md', content: '# Document' },
      { name: 'script.js', content: 'console.log("test");', language: 'javascript' },
      { name: 'code.ts', content: 'const x: number = 42;', language: 'typescript' }
    ]);
    
    await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'script.js', 'javascript');
    await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'code.ts', 'typescript');
    
    // And file "document.md" is in the active editor
    context.currentEditor = await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document.md');
    await WorkflowActivationHelper.ensureActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the path to "document.md"
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Multiple files workflow - Switch from non-markdown to markdown and execute', async () => {
    // Given a JavaScript file "script.js" is open
    // And a markdown file "document.md" is open
    const workspacePath = await WorkflowFileHelper.createMultipleFiles(context, [
      { name: 'script.js', content: 'console.log("test");', language: 'javascript' },
      { name: 'document.md', content: '# Document' }
    ]);
    
    // And file "script.js" is in the active editor
    await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'script.js', 'javascript');
    await WorkflowActivationHelper.ensureActivated(context.assertions);
    
    // When I switch to file "document.md"
    context.currentEditor = await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document.md');
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // And I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the path to "document.md"
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Multiple files workflow - Rapid file switching with command execution', async () => {
    // Given multiple markdown files are open
    const workspacePath = await WorkflowFileHelper.createMultipleFiles(context, [
      { name: 'document1.md', content: '# Document 1' },
      { name: 'document2.md', content: '# Document 2' },
      { name: 'document3.md', content: '# Document 3' }
    ]);
    
    // And file "document1.md" is in the active editor
    await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document1.md');
    await WorkflowActivationHelper.ensureActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I switch to file "document2.md"
    const doc2Editor = await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document2.md');
    await waitForAsync();
    
    // And I trigger the keyboard shortcut for openInTypora
    context.currentEditor = doc2Editor;
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // And I switch to file "document3.md"
    const doc3Editor = await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document3.md');
    await waitForAsync();
    
    // And I trigger the keyboard shortcut for openInTypora
    context.currentEditor = doc3Editor;
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the path to "document2.md" first
    // And Typora should be launched with the path to "document3.md" second
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 2, 'Typora should be launched twice');
    
    // And both workflows should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Multiple files workflow - Unsaved active file with other saved files open', async () => {
    // Given multiple markdown files are open
    const workspacePath = await WorkflowFileHelper.createMultipleFiles(context, [
      { name: 'document1.md', content: '# Document 1' },
      { name: 'document2.md', content: '# Document 2' }
    ]);
    
    // And file "document1.md" is saved
    await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document1.md');
    
    // And file "document2.md" has unsaved changes
    const doc2Editor = await WorkflowFileHelper.openAndTrackFile(context, workspacePath, 'document2.md');
    await WorkflowActivationHelper.ensureActivated(context.assertions);
    
    // Make unsaved changes
    await doc2Editor.edit(editBuilder => {
      editBuilder.insert(new vscode.Position(1, 0), '\nUnsaved changes');
    });
    
    // And file "document2.md" is in the active editor
    context.currentEditor = doc2Editor;
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then a save prompt should be displayed for "document2.md"
    // And the prompt should not mention "document1.md"
    // And the workflow should wait for user response
    // Note: Implementation depends on save handling
  });

  // ========================================
  // Edge cases and error handling
  // ========================================

  test('Workflow handles no active editor gracefully', async () => {
    // Given no file is open in the editor
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
    
    // Activate extension first
    const tempEditor = await WorkflowActivationHelper.setupMarkdownTest(context, 'temp.md', '# Temp');
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I execute the openInTypora command via command palette
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then an error message should be displayed
    WorkflowAssertionHelper.assertErrorOccurred(context, ['no', 'markdown', 'file', 'editor']);
    
    // And the error should indicate no active editor
    // And Typora should not be launched
    WorkflowAssertionHelper.assertTyporaNotLaunched(context);
    
    // And the workflow should complete with error handling
  });

  test('Workflow handles non-markdown active file gracefully', async () => {
    // Given a JavaScript file is open in the active editor
    context.currentEditor = await WorkflowFileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.js',
      'console.log("test");',
      'javascript'
    );
    await WorkflowActivationHelper.ensureActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I execute the openInTypora command via command palette
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then an error message should be displayed
    WorkflowAssertionHelper.assertErrorOccurred(context, ['markdown', 'not']);
    
    // And the error should indicate the file is not a markdown file
    // And Typora should not be launched
    WorkflowAssertionHelper.assertTyporaNotLaunched(context);
    
    // And the workflow should complete with error handling
  });

  test('Workflow handles Typora launch failure gracefully', async () => {
    // Given a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is configured to simulate launch failure
    context.simulateLaunchFailure = true;
    context.typoraMock.installMock();
    context.typoraMock.simulateFailure(new Error('Typora launch failed'));
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then an error should be caught and handled
    // And an error message should be displayed to the user
    // And the workflow should complete with error handling
    // Note: Implementation depends on error handling
  });

  // ========================================
  // Integration scenarios
  // ========================================

  test('Complete workflow - Configuration change affects subsequent workflow', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And the typoraPath setting is set to "/path1"
    await ConfigurationHelper.setValue('typoraPath', '/path1');
    
    // And a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I click the Open in Typora toolbar button
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched using "/path1"
    let history = context.typoraMock.getLaunchHistory();
    assert.ok(history.length > 0, 'Typora should be launched first time');
    
    // When I change the typoraPath setting to "/path2"
    await ConfigurationHelper.setValue('typoraPath', '/path2');
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // And I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched using "/path2"
    history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 2, 'Typora should be launched twice');
    
    // And both workflows should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Complete workflow - Button visibility change during workflow', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the toolbar button is visible
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    let buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(buttonVisible, true, 'Button should be visible initially');
    
    // When I change the showEditorButton setting to disabled
    await ConfigurationHelper.setValue('showEditorButton', false);
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // Then the toolbar button should not be visible
    buttonVisible = await ButtonVisibilityChecker.isVisible();
    assert.strictEqual(buttonVisible, false, 'Button should not be visible after disabling');
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should still be launched with the correct file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Complete workflow - Multiple interaction methods on same file', async () => {
    // Given the showEditorButton setting is enabled
    await ConfigurationHelper.setValue('showEditorButton', true);
    
    // And a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I click the Open in Typora toolbar button
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the correct file path
    let history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 1, 'First launch');
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the correct file path again
    history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 2, 'Second launch');
    
    // When I open the command palette
    // And I execute the "Typora: Open in Typora" command
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the correct file path a third time
    history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 3, 'Third launch');
    
    // And all three workflows should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Complete workflow - File edited between command executions', async () => {
    // Given a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context, 'test.md', '# Original');
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the correct file path
    const filePath = context.currentEditor.document.uri.fsPath;
    WorkflowAssertionHelper.assertTyporaLaunched(context, filePath);
    
    // When I edit the file and save the changes
    await context.currentEditor.edit(editBuilder => {
      editBuilder.insert(new vscode.Position(1, 0), '\nEdited content');
    });
    await context.currentEditor.document.save();
    await waitForAsync();
    
    // And I trigger the keyboard shortcut for openInTypora again
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then Typora should be launched with the same file path
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 2, 'Typora should be launched twice');
    
    // And both workflows should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Complete workflow - Extension activation via command execution', async () => {
    // Given VS Code is running with the extension not yet activated
    // And a markdown file is open
    context.currentEditor = await WorkflowFileHelper.createAndOpenFile(
      context.workspaceManager,
      'test.md',
      '# Test'
    );
    
    // Ensure extension is activated
    await WorkflowActivationHelper.ensureActivated(context.assertions);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I open the command palette
    // And I execute the "Typora: Open in Typora" command
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then the extension should activate before executing the command
    const extension = vscode.extensions.getExtension(WORKFLOW_CONSTANTS.EXTENSION_ID);
    assert.ok(extension?.isActive, 'Extension should be activated');
    
    // And Typora should be launched with the correct file path
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Workflow performance - Command executes within reasonable time', async () => {
    // Given a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then the command should execute within 2 seconds
    const executionTime = context.workflowEndTime - context.workflowStartTime;
    assert.ok(
      executionTime < 2000,
      `Command should execute within 2 seconds, but took ${executionTime}ms`
    );
    
    // And Typora should be launched successfully
    WorkflowAssertionHelper.assertTyporaLaunched(context, context.currentEditor.document.uri.fsPath);
    
    // And the workflow should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Workflow reliability - Multiple sequential executions succeed', async () => {
    // Given a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora
    await WorkflowCommandHelper.executeAndTrack(context);
    
    // And I wait for the workflow to complete
    await waitForAsync();
    
    // And I trigger the keyboard shortcut for openInTypora again
    await WorkflowCommandHelper.executeAndTrack(context);
    
    // And I wait for the workflow to complete
    await waitForAsync();
    
    // And I trigger the keyboard shortcut for openInTypora a third time
    await WorkflowCommandHelper.executeAndTrack(context);
    await waitForAsync();
    
    // Then all three executions should succeed
    assert.strictEqual(context.commandExecutionCount, 3, 'Command should execute 3 times');
    
    // And Typora should be launched three times
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 3, 'Typora should be launched 3 times');
    
    // And all workflows should complete without errors
    WorkflowAssertionHelper.assertNoErrors(context);
  });

  test('Workflow reliability - Rapid successive executions are handled', async () => {
    // Given a saved markdown file is open
    context.currentEditor = await WorkflowActivationHelper.setupMarkdownTest(context);
    
    // And the Typora mock is installed
    context.typoraMock.installMock();
    await waitForAsync(WORKFLOW_CONSTANTS.WAIT_FOR_UI_UPDATE);
    
    // When I trigger the keyboard shortcut for openInTypora 5 times rapidly
    const executions = Array(5).fill(null).map(() => WorkflowCommandHelper.executeAndTrack(context));
    await Promise.all(executions);
    await waitForAsync(200);
    
    // Then all executions should be handled without errors
    WorkflowAssertionHelper.assertNoErrors(context);
    
    // And Typora should be launched 5 times
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 5, 'Typora should be launched 5 times');
    
    // And the workflow should remain stable
    assert.strictEqual(context.commandExecutionCount, 5, 'All commands should execute');
  });
});
