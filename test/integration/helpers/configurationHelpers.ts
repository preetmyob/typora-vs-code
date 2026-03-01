/**
 * Configuration Test Helpers
 * 
 * Reusable helper functions for configuration testing.
 * Extracted from configuration.steps.ts to improve code organization.
 * 
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5
 */

import * as vscode from 'vscode';
import { TestWorkspaceManager, WorkspaceFile } from './testWorkspace';
import { TestAssertions } from './assertions';
import { TyporaMockManager } from './mockTypora';
import { TOOLBAR_CONSTANTS, ConfigurationHelper, waitForAsync } from './toolbarHelpers';

/**
 * Configuration test context interface
 */
export interface ConfigurationTestContext {
  workspaceManager: TestWorkspaceManager;
  assertions: TestAssertions;
  typoraMock: TyporaMockManager;
  currentEditor?: vscode.TextEditor;
  configValues: Map<string, any>;
  configChangeDetected: boolean;
  buttonVisible: boolean;
  defaultPath?: string;
  launchedPath?: string;
  originalShowErrorMessage?: typeof vscode.window.showErrorMessage;
  originalShowInformationMessage?: typeof vscode.window.showInformationMessage;
  errorMessages: string[];
  informationMessages: string[];
  configListeners: vscode.Disposable[];
}

/**
 * File creation and opening helper
 */
export class FileHelper {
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
    workspaceManager: TestWorkspaceManager,
    files: WorkspaceFile[]
  ): Promise<string> {
    return await workspaceManager.createWorkspace(files);
  }
}

/**
 * Extension activation helper
 */
export class ActivationHelper {
  /**
   * Ensure extension is activated
   */
  static async ensureActivated(assertions: TestAssertions): Promise<void> {
    await assertions.assertExtensionActivated(
      TOOLBAR_CONSTANTS.EXTENSION_ID,
      TOOLBAR_CONSTANTS.ACTIVATION_TIMEOUT
    );
  }
}

/**
 * Window API mocking helper
 */
export class WindowAPIMockHelper {
  /**
   * Install mocks for VS Code window API methods
   */
  static install(context: ConfigurationTestContext): void {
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
   * Restore original window API methods
   */
  static restore(context: ConfigurationTestContext): void {
    if (context.originalShowErrorMessage) {
      (vscode.window as any).showErrorMessage = context.originalShowErrorMessage;
    }
    if (context.originalShowInformationMessage) {
      (vscode.window as any).showInformationMessage = context.originalShowInformationMessage;
    }
  }
}

/**
 * Platform-specific path helper
 */
export class PlatformPathHelper {
  /**
   * Get platform-specific default Typora path
   */
  static getDefaultPath(platform: string = process.platform): string {
    switch (platform) {
      case 'win32':
        return 'C:\\Program Files\\Typora\\Typora.exe';
      case 'darwin':
        return '/Applications/Typora.app';
      case 'linux':
        return 'typora';
      default:
        return 'typora';
    }
  }

  /**
   * Verify platform-specific path format
   */
  static verifyPathFormat(path: string, platform: string): boolean {
    switch (platform) {
      case 'win32':
        return path.includes('Typora.exe');
      case 'darwin':
        return path.includes('Typora.app');
      case 'linux':
        return path === 'typora';
      default:
        return false;
    }
  }
}

/**
 * Configuration change listener helper
 */
export class ConfigChangeListenerHelper {
  /**
   * Install configuration change listener
   */
  static install(context: ConfigurationTestContext): void {
    const listener = vscode.workspace.onDidChangeConfiguration(e => {
      if (e.affectsConfiguration(TOOLBAR_CONSTANTS.CONFIG_SECTION)) {
        context.configChangeDetected = true;
      }
    });
    context.configListeners.push(listener);
  }

  /**
   * Dispose all configuration listeners
   */
  static disposeAll(context: ConfigurationTestContext): void {
    context.configListeners.forEach(listener => listener.dispose());
    context.configListeners = [];
  }
}

/**
 * Test context management helper
 */
export class TestContextHelper {
  /**
   * Reset context state
   */
  static resetState(context: ConfigurationTestContext): void {
    context.configValues.clear();
    context.configChangeDetected = false;
    context.buttonVisible = false;
    context.errorMessages = [];
    context.informationMessages = [];
  }

  /**
   * Clean up all context resources
   */
  static async cleanup(context: ConfigurationTestContext): Promise<void> {
    await context.workspaceManager.cleanup();
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
    
    WindowAPIMockHelper.restore(context);
    ConfigChangeListenerHelper.disposeAll(context);
    await ConfigurationHelper.resetToDefaults();
    
    this.resetState(context);
  }
}
