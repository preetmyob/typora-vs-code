/**
 * Test Assertion Helpers
 * 
 * Provides domain-specific assertions for integration tests.
 * 
 * Requirements: 2.1, 2.2, 3.1, 4.1, 5.1, 6.1
 * 
 * REFACTOR Phase: Extracted common patterns and improved error messages
 */

import * as vscode from 'vscode';

/**
 * Test assertion helpers for integration tests
 */
export class TestAssertions {
  /**
   * Build a detailed assertion error message
   * @param assertionType - Type of assertion that failed
   * @param details - Specific details about the failure
   * @param suggestion - Suggestion for resolving the issue
   */
  private buildErrorMessage(assertionType: string, details: string, suggestion: string): string {
    return `${assertionType} assertion failed: ${details} ${suggestion}`;
  }

  /**
   * Wait for a condition to be true with timeout
   * @param condition - Function that returns true when condition is met
   * @param timeout - Timeout in milliseconds
   * @param pollInterval - Interval between checks in milliseconds
   */
  private async waitForCondition(
    condition: () => boolean | Promise<boolean>,
    timeout: number,
    pollInterval: number = 100
  ): Promise<boolean> {
    const startTime = Date.now();
    while ((Date.now() - startTime) < timeout) {
      if (await condition()) {
        return true;
      }
      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }
    return false;
  }

  /**
   * Get and validate extension exists
   * @param extensionId - Extension identifier
   * @returns Extension object
   * @throws Error if extension not found
   */
  private getExtension(extensionId: string): vscode.Extension<any> {
    const extension = vscode.extensions.getExtension(extensionId);
    if (!extension) {
      throw new Error(
        this.buildErrorMessage(
          'Extension',
          `Extension '${extensionId}' not found.`,
          'Make sure the extension is installed and the ID is correct.'
        )
      );
    }
    return extension;
  }

  /**
   * Verify command is registered
   * @param commandId - Command identifier
   * @param commands - List of registered commands
   * @throws Error if command not found
   */
  private verifyCommandRegistered(commandId: string, commands: readonly string[]): void {
    if (!commands.includes(commandId)) {
      throw new Error(
        this.buildErrorMessage(
          'Command registration',
          `Command '${commandId}' not found in command registry.`,
          'Make sure the extension is activated and the command is properly registered.'
        )
      );
    }
  }

  /**
   * Parse configuration key into section and setting
   * @param key - Configuration key (e.g., 'extension.setting')
   * @returns Object with section and setting
   * @throws Error if key format is invalid
   */
  private parseConfigKey(key: string): { section: string; setting: string } {
    const parts = key.split('.');
    if (parts.length < 2) {
      throw new Error(
        this.buildErrorMessage(
          'Configuration',
          `Invalid configuration key '${key}'.`,
          `Expected format: 'section.setting' (e.g., 'typora-markdown-editor.typoraPath').`
        )
      );
    }
    return {
      section: parts.slice(0, -1).join('.'),
      setting: parts[parts.length - 1]
    };
  }
  /**
   * Assert extension is activated
   * @param extensionId - Extension identifier
   * @param timeout - Optional timeout in milliseconds (default: 5000)
   */
  async assertExtensionActivated(extensionId: string, timeout: number = 5000): Promise<void> {
    const extension = vscode.extensions.getExtension(extensionId);
    
    if (!extension) {
      throw new Error(
        this.buildErrorMessage(
          'Extension activation',
          `Extension '${extensionId}' not found after waiting ${timeout}ms.`,
          'Make sure the extension is installed and the ID is correct.'
        )
      );
    }

    // If already active, return immediately
    if (extension.isActive) {
      return;
    }

    // Wait for activation with timeout
    const activated = await this.waitForCondition(
      () => extension.isActive,
      timeout
    );

    if (!activated) {
      throw new Error(
        this.buildErrorMessage(
          'Extension activation',
          `Extension '${extensionId}' did not activate within ${timeout}ms.`,
          'The extension may have activation errors or the timeout may be too short. Check the extension\'s activation events.'
        )
      );
    }
  }

  /**
   * Assert command is registered
   * @param commandId - Command identifier
   */
  async assertCommandRegistered(commandId: string): Promise<void> {
    const commands = await vscode.commands.getCommands(true);
    this.verifyCommandRegistered(commandId, commands);
  }

  /**
   * Assert toolbar button is visible
   * @param commandId - Command identifier for the button
   */
  async assertToolbarButtonVisible(commandId: string): Promise<void> {
    // Verify command is registered
    const commands = await vscode.commands.getCommands(true);
    this.verifyCommandRegistered(commandId, commands);

    // Verify active editor exists
    const activeEditor = vscode.window.activeTextEditor;
    if (!activeEditor) {
      throw new Error(
        this.buildErrorMessage(
          'Toolbar button visibility',
          'No active editor found.',
          'Toolbar buttons require an active editor to be visible.'
        )
      );
    }

    // Verify editor is markdown
    const isMarkdown = activeEditor.document.languageId === 'markdown';
    if (!isMarkdown) {
      throw new Error(
        this.buildErrorMessage(
          'Toolbar button visibility',
          `Active editor is not a markdown file (language: ${activeEditor.document.languageId}).`,
          `The toolbar button for '${commandId}' is only visible for markdown files.`
        )
      );
    }

    // Verify showEditorButton configuration
    const config = vscode.workspace.getConfiguration('typora-markdown-editor');
    const showButton = config.get<boolean>('showEditorButton', true);
    if (!showButton) {
      throw new Error(
        this.buildErrorMessage(
          'Toolbar button visibility',
          `The 'showEditorButton' configuration is disabled.`,
          `The toolbar button for '${commandId}' is hidden when this setting is false.`
        )
      );
    }
  }

  /**
   * Assert configuration value matches expected
   * @param key - Configuration key (e.g., 'extension.setting')
   * @param expected - Expected value
   */
  async assertConfigValue(key: string, expected: any): Promise<void> {
    const { section, setting } = this.parseConfigKey(key);
    
    // Wait for configuration to be updated
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const config = vscode.workspace.getConfiguration(section);
    const actual = config.get(setting);

    if (actual !== expected) {
      throw new Error(
        this.buildErrorMessage(
          'Configuration value',
          `For '${key}': Expected ${JSON.stringify(expected)}, but got ${JSON.stringify(actual)}.`,
          'The configuration value does not match the expected value.'
        )
      );
    }
  }

  /**
   * Assert keybinding is registered
   * @param key - Keybinding key (e.g., 'ctrl+shift+t')
   * @param command - Command identifier
   */
  async assertKeybindingRegistered(key: string, command: string): Promise<void> {
    // Verify command is registered
    const commands = await vscode.commands.getCommands(true);
    this.verifyCommandRegistered(command, commands);

    // Get extension and verify it exists
    const extensionId = 'typora-vscode.typora-markdown-editor';
    const extension = this.getExtension(extensionId);

    // Check if the keybinding is defined in the extension's package.json
    const keybindings = extension.packageJSON?.contributes?.keybindings || [];
    const normalizedKey = this.normalizeKey(key);
    const platform = process.platform;
    
    const keybindingFound = keybindings.some((kb: any) => {
      if (kb.command !== command) {
        return false;
      }
      
      // Check platform-specific key or default key
      const kbKey = this.getPlatformKey(kb, platform);
      return this.normalizeKey(kbKey) === normalizedKey;
    });

    if (!keybindingFound) {
      throw new Error(
        this.buildErrorMessage(
          'Keybinding',
          `Keybinding '${key}' not found for command '${command}'.`,
          'The keybinding may not be registered or the extension may not be properly configured.'
        )
      );
    }
  }

  /**
   * Get platform-specific keybinding key
   * @param keybinding - Keybinding object from package.json
   * @param platform - Current platform
   * @returns Platform-specific key or default key
   */
  private getPlatformKey(keybinding: any, platform: string): string {
    if (platform === 'darwin' && keybinding.mac) {
      return keybinding.mac;
    }
    if (platform === 'win32' && keybinding.win) {
      return keybinding.win;
    }
    if (platform === 'linux' && keybinding.linux) {
      return keybinding.linux;
    }
    return keybinding.key || '';
  }

  /**
   * Normalize keybinding key for comparison
   * @param key - Keybinding key
   * @returns Normalized key
   */
  private normalizeKey(key: string): string {
    return key.toLowerCase().replace(/\s+/g, '');
  }
}
