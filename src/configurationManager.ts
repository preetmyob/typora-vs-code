import * as vscode from 'vscode';

/**
 * Extension configuration interface
 * Represents the user-configurable settings for the Typora Markdown Editor extension
 */
export interface ExtensionConfiguration {
  /**
   * Custom path to the Typora executable
   * If not set, the extension will search default installation locations
   */
  typoraPath?: string;
  
  /**
   * Whether to show the "Open in Typora" button in the editor toolbar
   * Defaults to true if not configured
   */
  showEditorButton: boolean;
}

/**
 * Configuration manager interface
 * Defines the contract for managing extension configuration
 */
export interface IConfigurationManager {
  /**
   * Retrieves the current extension configuration from VS Code workspace settings
   * @returns ExtensionConfiguration object with current settings
   * @throws Never throws - returns safe defaults if configuration cannot be read
   */
  getConfiguration(): ExtensionConfiguration;
  
  /**
   * Registers a listener for configuration changes
   * The callback will be invoked whenever any setting in the extension's configuration section changes
   * @param callback Function to call when configuration changes
   * @returns Disposable to unregister the listener when no longer needed
   */
  onConfigurationChanged(callback: () => void): vscode.Disposable;
}

/**
 * Configuration manager implementation
 * 
 * Handles reading VS Code workspace settings and listening for configuration changes.
 * This class provides a centralized way to access extension settings and react to changes.
 * 
 * @example
 * ```typescript
 * const configManager = new ConfigurationManager();
 * const config = configManager.getConfiguration();
 * console.log(`Typora path: ${config.typoraPath || 'default'}`);
 * 
 * // Listen for changes
 * const disposable = configManager.onConfigurationChanged(() => {
 *   console.log('Configuration changed!');
 * });
 * ```
 */
export class ConfigurationManager implements IConfigurationManager {
  /**
   * The VS Code configuration section name for this extension
   * All settings are stored under this namespace
   */
  private static readonly CONFIGURATION_SECTION = 'typora-markdown-editor';
  
  /**
   * Configuration key for the Typora executable path setting
   */
  private static readonly TYPORA_PATH_KEY = 'typoraPath';
  
  /**
   * Configuration key for the show editor button setting
   */
  private static readonly SHOW_EDITOR_BUTTON_KEY = 'showEditorButton';
  
  /**
   * Default value for showEditorButton setting
   */
  private static readonly DEFAULT_SHOW_EDITOR_BUTTON = true;
  
  /**
   * Get the configuration section name
   * Useful for external code that needs to reference the configuration section
   */
  static getConfigurationSection(): string {
    return ConfigurationManager.CONFIGURATION_SECTION;
  }
  
  /**
   * Retrieves the current extension configuration from VS Code workspace settings
   * 
   * This method safely reads configuration values and provides sensible defaults
   * if settings are not configured or cannot be read.
   * 
   * @returns ExtensionConfiguration object with typoraPath and showEditorButton
   * @throws Never throws - returns safe defaults if configuration cannot be read
   */
  getConfiguration(): ExtensionConfiguration {
    try {
      const config = this.getWorkspaceConfiguration();
      
      // Read typoraPath - undefined if not set
      const typoraPath = this.readTyporaPath(config);
      
      // Read showEditorButton - defaults to true if not set
      const showEditorButton = this.readShowEditorButton(config);
      
      return {
        typoraPath,
        showEditorButton
      };
    } catch (error) {
      // If configuration reading fails, return safe defaults
      // This ensures the extension continues to function even if there's a configuration error
      console.error('Failed to read configuration, using defaults:', error);
      return this.getDefaultConfiguration();
    }
  }
  
  /**
   * Get the VS Code workspace configuration for this extension
   * @returns Workspace configuration object
   * @private
   */
  private getWorkspaceConfiguration(): vscode.WorkspaceConfiguration {
    return vscode.workspace.getConfiguration(ConfigurationManager.CONFIGURATION_SECTION);
  }
  
  /**
   * Registers a listener for configuration changes
   * 
   * The callback will be invoked whenever any setting in the extension's configuration
   * section changes. This allows other components to react to configuration updates.
   * 
   * @param callback Function to call when configuration changes
   * @returns Disposable to unregister the listener when no longer needed
   * @throws Error if callback is not a function
   */
  onConfigurationChanged(callback: () => void): vscode.Disposable {
    if (typeof callback !== 'function') {
      throw new Error('Configuration change callback must be a function');
    }
    
    return vscode.workspace.onDidChangeConfiguration((event) => {
      // Only trigger callback if our extension's configuration changed
      if (this.affectsExtensionConfiguration(event)) {
        try {
          callback();
        } catch (error) {
          // Log callback errors but don't propagate them
          // This prevents one bad listener from breaking others
          console.error('Error in configuration change callback:', error);
        }
      }
    });
  }
  
  /**
   * Check if a configuration change event affects this extension's configuration
   * @param event Configuration change event
   * @returns True if the event affects this extension's configuration
   * @private
   */
  private affectsExtensionConfiguration(event: vscode.ConfigurationChangeEvent): boolean {
    return event.affectsConfiguration(ConfigurationManager.CONFIGURATION_SECTION);
  }
  
  /**
   * Reads the typoraPath setting from configuration
   * @param config VS Code workspace configuration object
   * @returns The configured Typora path or undefined if not set
   * @private
   */
  private readTyporaPath(config: vscode.WorkspaceConfiguration): string | undefined {
    const path = config.get<string>(ConfigurationManager.TYPORA_PATH_KEY);
    
    // Return undefined if path is empty string or whitespace
    if (path && path.trim().length > 0) {
      return path.trim();
    }
    
    return undefined;
  }
  
  /**
   * Reads the showEditorButton setting from configuration
   * @param config VS Code workspace configuration object
   * @returns The configured value or default (true) if not set
   * @private
   */
  private readShowEditorButton(config: vscode.WorkspaceConfiguration): boolean {
    return config.get<boolean>(
      ConfigurationManager.SHOW_EDITOR_BUTTON_KEY,
      ConfigurationManager.DEFAULT_SHOW_EDITOR_BUTTON
    );
  }
  
  /**
   * Returns default configuration values
   * Used as fallback when configuration cannot be read
   * @returns ExtensionConfiguration with default values
   * @private
   */
  private getDefaultConfiguration(): ExtensionConfiguration {
    return {
      typoraPath: undefined,
      showEditorButton: ConfigurationManager.DEFAULT_SHOW_EDITOR_BUTTON
    };
  }
}
