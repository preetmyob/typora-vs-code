/**
 * Toolbar Test Helpers
 * 
 * Reusable helper functions for toolbar button testing.
 * Extracted from toolbar.steps.ts to improve code organization.
 * 
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5
 */

import * as vscode from 'vscode';

/**
 * Constants for toolbar testing
 */
export const TOOLBAR_CONSTANTS = {
  EXTENSION_ID: 'typora-vscode.typora-markdown-editor',
  COMMAND_ID: 'typora-markdown-editor.openInTypora',
  CONFIG_SECTION: 'typora-markdown-editor',
  ACTIVATION_TIMEOUT: 5000,
  CONFIG_UPDATE_DELAY: 300,
  WAIT_FOR_UI_UPDATE: 200
} as const;

/**
 * Configuration management helpers
 */
export class ConfigurationHelper {
  /**
   * Set a configuration value
   */
  static async setValue(key: string, value: any): Promise<void> {
    const config = vscode.workspace.getConfiguration(TOOLBAR_CONSTANTS.CONFIG_SECTION);
    await config.update(key, value, vscode.ConfigurationTarget.Global);
    await this.waitForConfigUpdate();
  }

  /**
   * Get a configuration value
   */
  static getValue(key: string): any {
    const config = vscode.workspace.getConfiguration(TOOLBAR_CONSTANTS.CONFIG_SECTION);
    return config.get(key);
  }

  /**
   * Reset configuration to defaults
   */
  static async resetToDefaults(): Promise<void> {
    const config = vscode.workspace.getConfiguration(TOOLBAR_CONSTANTS.CONFIG_SECTION);
    await config.update('showEditorButton', undefined, vscode.ConfigurationTarget.Global);
    await config.update('typoraPath', undefined, vscode.ConfigurationTarget.Global);
  }

  /**
   * Wait for configuration update to propagate
   */
  private static async waitForConfigUpdate(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, TOOLBAR_CONSTANTS.CONFIG_UPDATE_DELAY));
  }
}

/**
 * Button visibility checker
 */
export class ButtonVisibilityChecker {
  /**
   * Check if toolbar button should be visible based on current conditions
   * This checks the conditions that determine visibility, not the actual UI state
   */
  static async isVisible(): Promise<boolean> {
    const commandRegistered = await this.isCommandRegistered();
    const markdownActive = this.isMarkdownEditorActive();
    const configEnabled = this.isButtonConfigEnabled();
    
    return commandRegistered && markdownActive && configEnabled;
  }

  /**
   * Check if the command is registered
   */
  private static async isCommandRegistered(): Promise<boolean> {
    const commands = await vscode.commands.getCommands(true);
    return commands.includes(TOOLBAR_CONSTANTS.COMMAND_ID);
  }

  /**
   * Check if active editor is markdown
   */
  private static isMarkdownEditorActive(): boolean {
    const activeEditor = vscode.window.activeTextEditor;
    return activeEditor?.document.languageId === 'markdown';
  }

  /**
   * Check if showEditorButton configuration is enabled
   */
  private static isButtonConfigEnabled(): boolean {
    const showButton = ConfigurationHelper.getValue('showEditorButton');
    return showButton !== false;
  }
}

/**
 * Button properties retrieval
 */
export interface ButtonProperties {
  icon?: string;
  tooltip?: string;
}

export class ButtonPropertiesHelper {
  /**
   * Get button properties from package.json contributions
   */
  static getProperties(): ButtonProperties {
    const extension = vscode.extensions.getExtension(TOOLBAR_CONSTANTS.EXTENSION_ID);
    if (!extension) {
      return {};
    }

    // Check menu item configuration first
    const menuProperties = this.getMenuProperties(extension);
    if (menuProperties.icon || menuProperties.tooltip) {
      return menuProperties;
    }

    // Fall back to command configuration
    return this.getCommandProperties(extension);
  }

  /**
   * Get properties from menu contribution
   */
  private static getMenuProperties(extension: vscode.Extension<any>): ButtonProperties {
    const menus = extension.packageJSON?.contributes?.menus?.['editor/title'] || [];
    const buttonConfig = menus.find((menu: any) => menu.command === TOOLBAR_CONSTANTS.COMMAND_ID);
    
    if (buttonConfig) {
      return {
        icon: buttonConfig.icon,
        tooltip: buttonConfig.title || buttonConfig.tooltip
      };
    }
    
    return {};
  }

  /**
   * Get properties from command contribution
   */
  private static getCommandProperties(extension: vscode.Extension<any>): ButtonProperties {
    const commands = extension.packageJSON?.contributes?.commands || [];
    const commandConfig = commands.find((cmd: any) => cmd.command === TOOLBAR_CONSTANTS.COMMAND_ID);
    
    if (commandConfig) {
      return {
        icon: commandConfig.icon,
        tooltip: commandConfig.title || commandConfig.tooltip
      };
    }
    
    return {};
  }
}

/**
 * Language detection helper
 */
export class LanguageHelper {
  private static readonly LANGUAGE_MAP: Record<string, string> = {
    'md': 'markdown',
    'js': 'javascript',
    'ts': 'typescript',
    'json': 'json',
    'html': 'html',
    'css': 'css',
    'py': 'python',
    'java': 'java',
    'cpp': 'cpp',
    'c': 'c'
  };

  /**
   * Get language identifier from filename extension
   */
  static getLanguageFromFilename(filename: string): string | undefined {
    const ext = filename.split('.').pop()?.toLowerCase();
    return ext ? this.LANGUAGE_MAP[ext] : undefined;
  }
}

/**
 * Async wait helper
 */
export async function waitForAsync(ms: number = 100): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, ms));
}
