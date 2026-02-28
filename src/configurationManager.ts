import * as vscode from 'vscode';

/**
 * Extension configuration interface
 */
export interface ExtensionConfiguration {
  typoraPath?: string;
  showEditorButton: boolean;
}

/**
 * Configuration manager interface
 */
export interface IConfigurationManager {
  getConfiguration(): ExtensionConfiguration;
  onConfigurationChanged(callback: () => void): vscode.Disposable;
}

/**
 * Configuration manager implementation
 * Handles reading VS Code workspace settings and listening for configuration changes
 */
export class ConfigurationManager implements IConfigurationManager {
  private static readonly CONFIGURATION_SECTION = 'typora-markdown-editor';
  
  /**
   * Get the current extension configuration
   * @returns ExtensionConfiguration object with typoraPath and showEditorButton
   */
  getConfiguration(): ExtensionConfiguration {
    const config = vscode.workspace.getConfiguration(ConfigurationManager.CONFIGURATION_SECTION);
    
    return {
      typoraPath: config.get<string>('typoraPath'),
      showEditorButton: config.get<boolean>('showEditorButton', true)
    };
  }
  
  /**
   * Register a listener for configuration changes
   * @param callback Function to call when configuration changes
   * @returns Disposable to unregister the listener
   */
  onConfigurationChanged(callback: () => void): vscode.Disposable {
    return vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration(ConfigurationManager.CONFIGURATION_SECTION)) {
        callback();
      }
    });
  }
}
