import * as path from 'path';
import * as vscode from 'vscode';
import { PlatformDetector } from './platformDetector';
import { ConfigurationManager } from './configurationManager';
import { getPlatformHandler } from './platformHandlers';

/**
 * Result of a Typora launch operation
 */
export interface LaunchResult {
  /**
   * Whether the launch was successful
   */
  success: boolean;
  
  /**
   * Error message if launch failed
   */
  error?: string;
}

/**
 * Interface for launching Typora with markdown files
 */
export interface TyporaLauncher {
  /**
   * Launch Typora with the specified file path
   * @param filePath Path to the markdown file to open
   * @returns Promise resolving to LaunchResult
   */
  launch(filePath: string): Promise<LaunchResult>;
}

/**
 * Platform-aware implementation of TyporaLauncher
 * 
 * This class orchestrates the process of launching Typora:
 * 1. Validates the file path
 * 2. Converts relative paths to absolute paths
 * 3. Detects the current platform
 * 4. Resolves the Typora executable path (custom or default)
 * 5. Launches Typora with the file
 */
export class PlatformAwareTyporaLauncher implements TyporaLauncher {
  constructor(
    private platformDetector: PlatformDetector,
    private configManager: ConfigurationManager
  ) {}

  /**
   * Launch Typora with the specified file path
   * 
   * This method implements the complete launch workflow:
   * - Path resolution (custom path first, then defaults)
   * - Absolute path conversion for file paths
   * - File system validation
   * - Platform-specific launching
   * 
   * @param filePath Path to the markdown file to open
   * @returns Promise resolving to LaunchResult with success status and error details
   */
  async launch(filePath: string): Promise<LaunchResult> {
    try {
      // Validate file path
      if (!filePath || filePath.trim().length === 0) {
        return {
          success: false,
          error: 'Please save the file before opening in Typora.'
        };
      }

      // Check if this is an untitled document
      if (filePath.startsWith('untitled:') || filePath === 'Untitled-1' || filePath.includes('Untitled-')) {
        return {
          success: false,
          error: 'Please save the file before opening in Typora.'
        };
      }

      // Convert to absolute path
      const absoluteFilePath = this.convertToAbsolutePath(filePath);

      // Get configuration
      const config = this.configManager.getConfiguration();

      // Detect platform
      const platform = this.platformDetector.getCurrentPlatform();
      const platformHandler = getPlatformHandler(platform);

      // Resolve Typora executable path
      // Check custom path first, then default locations
      const executablePath = await platformHandler.findTyporaExecutable(config.typoraPath);

      if (!executablePath) {
        return {
          success: false,
          error: 'Typora not found. Please install Typora or configure a custom path in settings.'
        };
      }

      // Launch Typora
      await platformHandler.launchTypora(executablePath, absoluteFilePath);

      return {
        success: true
      };
    } catch (error: any) {
      // Handle launch failures
      return {
        success: false,
        error: error.message || 'Failed to launch Typora. Please check that Typora is installed correctly.'
      };
    }
  }

  /**
   * Convert a file path to an absolute path
   * 
   * Handles:
   * - Already absolute paths (returned unchanged)
   * - Relative paths (resolved from workspace root or cwd)
   * - Workspace-relative paths (starting with ./)
   * 
   * @param filePath The file path to convert
   * @returns Absolute file path
   * @private
   */
  private convertToAbsolutePath(filePath: string): string {
    // If already absolute, return as-is
    if (path.isAbsolute(filePath)) {
      return filePath;
    }

    // Try to resolve relative to workspace root
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (workspaceFolders && workspaceFolders.length > 0) {
      const workspaceRoot = workspaceFolders[0].uri.fsPath;
      return path.resolve(workspaceRoot, filePath);
    }

    // Fallback: resolve relative to current working directory
    return path.resolve(filePath);
  }
}
