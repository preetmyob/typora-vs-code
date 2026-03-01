/**
 * Keybinding Test Helpers
 * 
 * Reusable helper functions for keyboard shortcut testing.
 * Extracted from keybindings.steps.ts to improve code organization.
 * 
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5
 */

import * as vscode from 'vscode';

/**
 * Constants for keybinding testing
 */
export const KEYBINDING_CONSTANTS = {
  EXTENSION_ID: 'typora-vscode.typora-markdown-editor',
  COMMAND_ID: 'typora-markdown-editor.openInTypora',
  ACTIVATION_TIMEOUT: 5000,
  WAIT_FOR_UI_UPDATE: 300
} as const;

/**
 * Platform-specific keyboard shortcuts
 */
export const SHORTCUTS = {
  win32: 'ctrl+shift+t',
  linux: 'ctrl+shift+t',
  darwin: 'cmd+shift+t'
} as const;

/**
 * Extension helper functions
 */
export class ExtensionHelper {
  /**
   * Get the extension object
   */
  static getExtension(): vscode.Extension<any> {
    const extension = vscode.extensions.getExtension(KEYBINDING_CONSTANTS.EXTENSION_ID);
    if (!extension) {
      throw new Error(`Extension ${KEYBINDING_CONSTANTS.EXTENSION_ID} not found`);
    }
    return extension;
  }

  /**
   * Get keybindings from package.json
   */
  static getKeybindingsFromPackageJson(): any[] {
    const extension = this.getExtension();
    return extension.packageJSON?.contributes?.keybindings || [];
  }
}

/**
 * Platform-specific shortcut helpers
 */
export class ShortcutHelper {
  /**
   * Get the expected shortcut for a specific platform
   */
  static getExpectedShortcut(platform?: string): string {
    const currentPlatform = platform || process.platform;
    return SHORTCUTS[currentPlatform as keyof typeof SHORTCUTS] || SHORTCUTS.linux;
  }

  /**
   * Verify keybinding is registered for a specific platform
   */
  static verifyKeybindingForPlatform(platform: string): void {
    const keybindings = ExtensionHelper.getKeybindingsFromPackageJson();
    const expectedShortcut = this.getExpectedShortcut(platform);
    
    const keybinding = keybindings.find((kb: any) => kb.command === KEYBINDING_CONSTANTS.COMMAND_ID);
    if (!keybinding) {
      throw new Error(`Keybinding for ${KEYBINDING_CONSTANTS.COMMAND_ID} not found`);
    }
    
    // Check platform-specific key
    if (platform === 'darwin') {
      if (keybinding.mac !== expectedShortcut) {
        throw new Error(`macOS shortcut should be ${expectedShortcut}, got ${keybinding.mac}`);
      }
    } else {
      if (keybinding.key !== expectedShortcut) {
        throw new Error(`${platform} shortcut should be ${expectedShortcut}, got ${keybinding.key}`);
      }
    }
  }

  /**
   * Verify when clause is correct
   */
  static verifyWhenClause(): void {
    const keybindings = ExtensionHelper.getKeybindingsFromPackageJson();
    const keybinding = keybindings.find((kb: any) => kb.command === KEYBINDING_CONSTANTS.COMMAND_ID);
    
    if (!keybinding) {
      throw new Error(`Keybinding for ${KEYBINDING_CONSTANTS.COMMAND_ID} not found`);
    }
    
    const whenClause = keybinding.when;
    if (!whenClause) {
      throw new Error('Keybinding should have a when clause');
    }
    
    if (!whenClause.includes('markdown')) {
      throw new Error('When clause should reference markdown');
    }
  }
}

/**
 * Async wait helper
 */
export async function waitForAsync(ms: number = 100): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, ms));
}
