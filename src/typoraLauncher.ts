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
 * 
 * @example
 * ```typescript
 * const launcher = new PlatformAwareTyporaLauncher(platformDetector, configManager);
 * const result = await launcher.launch('/path/to/file.md');
 * if (result.success) {
 *   console.log('Typora launched successfully');
 * } else {
 *   console.error('Launch failed:', result.error);
 * }
 * ```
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
   * - Path validation and error handling
   * - Absolute path conversion for file paths
   * - Typora executable resolution (custom path first, then defaults)
   * - Platform-specific launching
   * 
   * @param filePath Path to the markdown file to open (can be relative or absolute)
   * @returns Promise resolving to LaunchResult with success status and error details
   * 
   * @example
   * ```typescript
   * // Launch with relative path
   * await launcher.launch('docs/readme.md');
   * 
   * // Launch with absolute path
   * await launcher.launch('/home/user/notes.md');
   * ```
   */
  async launch(filePath: string): Promise<LaunchResult> {
    try {
      // Validate file path
      const validationError = this.validateFilePath(filePath);
      if (validationError) {
        return {
          success: false,
          error: validationError
        };
      }

      // Convert to absolute path
      const absoluteFilePath = this.convertToAbsolutePath(filePath);

      // Resolve Typora executable path
      const executablePath = await this.resolveTyporaExecutable();
      if (!executablePath) {
        return {
          success: false,
          error: 'Typora not found. Please install Typora or configure a custom path in settings.'
        };
      }

      // Launch Typora with the file
      await this.launchTyporaProcess(executablePath, absoluteFilePath);

      return {
        success: true
      };
    } catch (error: any) {
      // Handle launch failures with detailed error message
      return this.createErrorResult(error);
    }
  }

  /**
   * Validate the file path for common issues
   * 
   * Checks for:
   * - Empty or whitespace-only paths
   * - Untitled documents that haven't been saved
   * 
   * @param filePath The file path to validate
   * @returns Error message if validation fails, undefined if valid
   * @private
   */
  private validateFilePath(filePath: string): string | undefined {
    // Check for empty or whitespace-only paths
    if (!filePath || filePath.trim().length === 0) {
      return 'Please save the file before opening in Typora.';
    }

    // Check if this is an untitled document
    if (this.isUntitledDocument(filePath)) {
      return 'Please save the file before opening in Typora.';
    }

    return undefined;
  }

  /**
   * Check if a file path represents an untitled document
   * 
   * @param filePath The file path to check
   * @returns True if the path represents an untitled document
   * @private
   */
  private isUntitledDocument(filePath: string): boolean {
    return filePath.startsWith('untitled:') || 
           filePath === 'Untitled-1' || 
           filePath.includes('Untitled-');
  }

  /**
   * Resolve the Typora executable path
   * 
   * Resolution order:
   * 1. Custom path from configuration (if set)
   * 2. Default platform-specific locations
   * 
   * @returns Promise resolving to the executable path, or undefined if not found
   * @private
   */
  private async resolveTyporaExecutable(): Promise<string | undefined> {
    // Get configuration
    const config = this.configManager.getConfiguration();

    // Detect platform and get handler
    const platform = this.platformDetector.getCurrentPlatform();
    const platformHandler = getPlatformHandler(platform);

    // Check custom path first, then default locations
    return await platformHandler.findTyporaExecutable(config.typoraPath);
  }

  /**
   * Launch the Typora process with the specified file
   * 
   * @param executablePath Path to the Typora executable
   * @param filePath Absolute path to the markdown file
   * @returns Promise that resolves when Typora is launched
   * @throws Error if the launch process fails
   * @private
   */
  private async launchTyporaProcess(executablePath: string, filePath: string): Promise<void> {
    const platform = this.platformDetector.getCurrentPlatform();
    const platformHandler = getPlatformHandler(platform);
    
    await platformHandler.launchTypora(executablePath, filePath);
  }

  /**
   * Create an error result from an exception
   * 
   * @param error The error that occurred
   * @returns LaunchResult with error details
   * @private
   */
  private createErrorResult(error: any): LaunchResult {
    const errorMessage = error.message || 'Failed to launch Typora. Please check that Typora is installed correctly.';
    
    return {
      success: false,
      error: errorMessage
    };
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
   * 
   * @example
   * ```typescript
   * // Already absolute
   * convertToAbsolutePath('/home/user/file.md') // => '/home/user/file.md'
   * 
   * // Relative to workspace
   * convertToAbsolutePath('docs/readme.md') // => '/workspace/docs/readme.md'
   * 
   * // Workspace-relative
   * convertToAbsolutePath('./notes.md') // => '/workspace/notes.md'
   * ```
   * 
   * @private
   */
  private convertToAbsolutePath(filePath: string): string {
    // If already absolute, return as-is
    if (path.isAbsolute(filePath)) {
      return filePath;
    }

    // Try to resolve relative to workspace root
    const workspaceRoot = this.getWorkspaceRoot();
    if (workspaceRoot) {
      return path.resolve(workspaceRoot, filePath);
    }

    // Fallback: resolve relative to current working directory
    return path.resolve(filePath);
  }

  /**
   * Get the workspace root path
   * 
   * @returns Workspace root path, or undefined if no workspace is open
   * @private
   */
  private getWorkspaceRoot(): string | undefined {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (workspaceFolders && workspaceFolders.length > 0) {
      return workspaceFolders[0].uri.fsPath;
    }
    return undefined;
  }
}
