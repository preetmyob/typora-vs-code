/**
 * Workflow Test Helpers
 * 
 * Reusable helper functions for workflow testing.
 * Extracted from workflows.steps.ts to improve code organization.
 * 
 * Requirements: 7.1, 7.2, 7.3, 7.4, 7.5
 */

import * as assert from 'assert';
import * as vscode from 'vscode';
import { TestWorkspaceManager, WorkspaceFile } from './testWorkspace';
import { TestAssertions } from './assertions';
import { TyporaMockManager } from './mockTypora';
import { ConfigurationHelper } from './toolbarHelpers';

/**
 * Constants for workflow testing
 */
export const WORKFLOW_CONSTANTS = {
  EXTENSION_ID: 'typora-vscode.typora-markdown-editor',
  COMMAND_ID: 'typora-markdown-editor.openInTypora',
  ACTIVATION_TIMEOUT: 5000,
  COMMAND_TIMEOUT: 2000,
  WAIT_FOR_UI_UPDATE: 300
} as const;

/**
 * Shared test context for workflow tests
 */
export interface WorkflowTestContext {
  workspaceManager: TestWorkspaceManager;
  assertions: TestAssertions;
  typoraMock: TyporaMockManager;
  currentEditor?: vscode.TextEditor;
  errorMessages: string[];
  informationMessages: string[];
  commandExecutionCount: number;
  typoraLaunchCount: number;
  savePromptShown: boolean;
  userSavedFile: boolean;
  userCancelledSave: boolean;
  workflowStartTime: number;
  workflowEndTime: number;
  originalShowErrorMessage?: typeof vscode.window.showErrorMessage;
  originalShowInformationMessage?: typeof vscode.window.showInformationMessage;
  originalShowWarningMessage?: typeof vscode.window.showWarningMessage;
  originalShowSaveDialog?: typeof vscode.window.showSaveDialog;
  multipleFiles: Map<string, vscode.TextEditor>;
  activeFileName?: string;
  customTyporaPath?: string;
  simulateLaunchFailure: boolean;
}

/**
 * Test context management helper
 */
export class WorkflowTestContextManager {
  /**
   * Create a new test context with all required helpers
   */
  static create(): WorkflowTestContext {
    return {
      workspaceManager: new TestWorkspaceManager(),
      assertions: new TestAssertions(),
      typoraMock: new TyporaMockManager(),
      errorMessages: [],
      informationMessages: [],
      commandExecutionCount: 0,
      typoraLaunchCount: 0,
      savePromptShown: false,
      userSavedFile: false,
      userCancelledSave: false,
      workflowStartTime: 0,
      workflowEndTime: 0,
      multipleFiles: new Map(),
      simulateLaunchFailure: false
    };
  }

  /**
   * Clean up test context after test execution
   */
  static async cleanup(context: WorkflowTestContext): Promise<void> {
    await context.workspaceManager.cleanup();
    context.typoraMock.reset();
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
    
    // Restore original window API methods
    WindowAPIMockHelper.restore(context);
    
    // Reset configuration to defaults
    await ConfigurationHelper.resetToDefaults();
    
    // Reset context state
    this.resetState(context);
  }

  /**
   * Reset context state
   */
  private static resetState(context: WorkflowTestContext): void {
    context.errorMessages = [];
    context.informationMessages = [];
    context.commandExecutionCount = 0;
    context.typoraLaunchCount = 0;
    context.savePromptShown = false;
    context.userSavedFile = false;
    context.userCancelledSave = false;
    context.workflowStartTime = 0;
    context.workflowEndTime = 0;
    context.multipleFiles.clear();
    context.activeFileName = undefined;
    context.customTyporaPath = undefined;
    context.simulateLaunchFailure = false;
  }
}

/**
 * Window API mocking helper
 */
export class WindowAPIMockHelper {
  /**
   * Install mocks for VS Code window API methods
   */
  static install(context: WorkflowTestContext): void {
    // Store original methods
    context.originalShowErrorMessage = vscode.window.showErrorMessage;
    context.originalShowInformationMessage = vscode.window.showInformationMessage;
    context.originalShowWarningMessage = vscode.window.showWarningMessage;
    context.originalShowSaveDialog = vscode.window.showSaveDialog;
    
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
    
    // Mock showWarningMessage
    (vscode.window as any).showWarningMessage = async (message: string, ...items: string[]) => {
      context.informationMessages.push(message);
      return undefined;
    };
    
    // Mock showSaveDialog
    (vscode.window as any).showSaveDialog = async (options: vscode.SaveDialogOptions) => {
      context.savePromptShown = true;
      if (context.userSavedFile) {
        return vscode.Uri.file('/tmp/saved-file.md');
      }
      return undefined;
    };
  }

  /**
   * Restore original window API methods
   */
  static restore(context: WorkflowTestContext): void {
    if (context.originalShowErrorMessage) {
      (vscode.window as any).showErrorMessage = context.originalShowErrorMessage;
    }
    if (context.originalShowInformationMessage) {
      (vscode.window as any).showInformationMessage = context.originalShowInformationMessage;
    }
    if (context.originalShowWarningMessage) {
      (vscode.window as any).showWarningMessage = context.originalShowWarningMessage;
    }
    if (context.originalShowSaveDialog) {
      (vscode.window as any).showSaveDialog = context.originalShowSaveDialog;
    }
  }
}

/**
 * File creation and management helper
 */
export class WorkflowFileHelper {
  /**
   * Create and open a file in the workspace
   */
  static async createAndOpenFile(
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
   * Create multiple files in workspace
   */
  static async createMultipleFiles(
    context: WorkflowTestContext,
    fileConfigs: Array<{ name: string; content: string; language?: string }>
  ): Promise<string> {
    const files: WorkspaceFile[] = fileConfigs.map(config => ({
      name: config.name,
      content: config.content,
      language: config.language
    }));
    return await context.workspaceManager.createWorkspace(files);
  }

  /**
   * Open and track a file
   */
  static async openAndTrackFile(
    context: WorkflowTestContext,
    workspacePath: string,
    filename: string,
    language?: string
  ): Promise<vscode.TextEditor> {
    const filePath = `${workspacePath}/${filename}`;
    const editor = await context.workspaceManager.openFile(filePath, language);
    context.multipleFiles.set(filename, editor);
    context.activeFileName = filename;
    return editor;
  }
}

/**
 * Extension activation helper
 */
export class WorkflowActivationHelper {
  /**
   * Ensure extension is activated
   */
  static async ensureActivated(assertions: TestAssertions): Promise<void> {
    await assertions.assertExtensionActivated(
      WORKFLOW_CONSTANTS.EXTENSION_ID,
      WORKFLOW_CONSTANTS.ACTIVATION_TIMEOUT
    );
  }

  /**
   * Setup test environment with a markdown file
   */
  static async setupMarkdownTest(
    context: WorkflowTestContext,
    filename: string = 'test.md',
    content: string = '# Test'
  ): Promise<vscode.TextEditor> {
    const editor = await WorkflowFileHelper.createAndOpenFile(
      context.workspaceManager,
      filename,
      content
    );
    await this.ensureActivated(context.assertions);
    return editor;
  }
}

/**
 * Command execution helper
 */
export class WorkflowCommandHelper {
  /**
   * Execute command and track execution
   */
  static async executeAndTrack(context: WorkflowTestContext): Promise<void> {
    context.workflowStartTime = Date.now();
    try {
      await vscode.commands.executeCommand(WORKFLOW_CONSTANTS.COMMAND_ID);
      context.commandExecutionCount++;
    } catch (error) {
      if (error instanceof Error) {
        context.errorMessages.push(error.message);
      }
    }
    context.workflowEndTime = Date.now();
  }
}

/**
 * Assertion helper for workflow tests
 */
export class WorkflowAssertionHelper {
  /**
   * Verify Typora was launched with correct file path
   */
  static assertTyporaLaunched(
    context: WorkflowTestContext,
    filePath: string,
    message?: string
  ): void {
    const history = context.typoraMock.getLaunchHistory();
    assert.ok(history.length > 0, message || 'Typora should be launched');
    
    const launched = context.typoraMock.verifyLaunch(filePath, [filePath]);
    assert.ok(launched, `Typora should be launched with file path: ${filePath}`);
  }

  /**
   * Verify Typora was not launched
   */
  static assertTyporaNotLaunched(context: WorkflowTestContext): void {
    const history = context.typoraMock.getLaunchHistory();
    assert.strictEqual(history.length, 0, 'Typora should not be launched');
  }

  /**
   * Verify no errors occurred
   */
  static assertNoErrors(context: WorkflowTestContext): void {
    assert.strictEqual(
      context.errorMessages.length,
      0,
      `No errors should occur, but got: ${context.errorMessages.join(', ')}`
    );
  }

  /**
   * Verify an error occurred
   */
  static assertErrorOccurred(context: WorkflowTestContext, expectedKeywords: string[]): void {
    const allMessages = [...context.errorMessages, ...context.informationMessages];
    assert.ok(allMessages.length > 0, 'An error or information message should be displayed');
    
    const messageText = allMessages.join(' ').toLowerCase();
    const hasExpectedKeyword = expectedKeywords.some(keyword => 
      messageText.includes(keyword.toLowerCase())
    );
    
    assert.ok(
      hasExpectedKeyword,
      `Message should contain one of: ${expectedKeywords.join(', ')}. Got: ${messageText}`
    );
  }
}

/**
 * Async wait helper
 */
export async function waitForAsync(ms: number = 100): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, ms));
}
