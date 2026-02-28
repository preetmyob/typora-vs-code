import * as vscode from 'vscode';
import { FileValidator } from './fileValidator';
import { IUnsavedChangesHandler, SaveAction } from './unsavedChangesHandler';
import { TyporaLauncher } from './typoraLauncher';

/**
 * Error types for extension operations
 */
export enum ErrorType {
  TyporaNotFound = 'TYPORA_NOT_FOUND',
  InvalidFile = 'INVALID_FILE',
  LaunchFailed = 'LAUNCH_FAILED',
  SaveFailed = 'SAVE_FAILED'
}

/**
 * Result of a command execution
 */
export interface CommandResult {
  /**
   * Whether the command executed successfully
   */
  success: boolean;
  
  /**
   * Error message if command failed
   */
  error?: string;
}

/**
 * Interface for command handlers
 */
export interface CommandHandler {
  /**
   * Execute the open-in-Typora command
   * @returns Promise that resolves with the command result
   */
  executeOpenInTypora(): Promise<CommandResult | void>;
}

/**
 * Implementation of CommandHandler for opening files in Typora
 * 
 * This class orchestrates the complete workflow:
 * 1. Validate that the active file is a markdown file
 * 2. Handle any unsaved changes (prompt user if needed)
 * 3. Launch Typora with the file path
 * 4. Handle all error scenarios with appropriate notifications
 * 5. Log errors to the extension output channel
 */
export class OpenInTyporaCommand implements CommandHandler {
  private outputChannel: vscode.OutputChannel;

  constructor(
    private fileValidator: FileValidator,
    private unsavedChangesHandler: IUnsavedChangesHandler,
    private typoraLauncher: TyporaLauncher
  ) {
    // Create output channel for logging
    this.outputChannel = vscode.window.createOutputChannel('Typora Markdown Editor');
  }

  /**
   * Execute the open-in-Typora command
   * 
   * Workflow:
   * 1. Validate file is markdown
   * 2. Handle unsaved changes
   * 3. Launch Typora
   * 
   * Each step can fail and will display appropriate error messages
   */
  async executeOpenInTypora(): Promise<CommandResult | void> {
    try {
      // Step 1: Validate file is markdown
      const document = this.fileValidator.getActiveMarkdownFile();
      if (!document) {
        await this.handleInvalidFileError();
        return;
      }

      // Step 2: Handle unsaved changes
      const saveAction = await this.unsavedChangesHandler.handleUnsavedChanges(document);
      
      // If user cancelled, abort the operation
      if (saveAction === SaveAction.Cancel) {
        // Operation aborted by user - no error message needed
        return;
      }

      // If user chose to save, save the document
      if (saveAction === SaveAction.Save && document.isDirty) {
        const saveSuccess = await document.save();
        if (!saveSuccess) {
          await this.handleSaveFailedError(document.fileName);
          return;
        }
      }

      // Step 3: Launch Typora
      const launchResult = await this.typoraLauncher.launch(document.fileName);
      
      if (!launchResult.success) {
        await this.handleLaunchError(launchResult.error, document.fileName);
        return launchResult;
      }

      return launchResult;

    } catch (error: any) {
      // Handle unexpected errors
      await this.handleUnexpectedError(error);
    }
  }

  /**
   * Handle invalid file type error
   * Shows information message and logs error
   */
  private async handleInvalidFileError(): Promise<void> {
    const message = 'This command only works with markdown files. Please open a markdown file and try again.';
    await vscode.window.showInformationMessage(message);
    
    this.logError(
      ErrorType.InvalidFile,
      message,
      'No active markdown file'
    );
  }

  /**
   * Handle save failed error
   * Shows error message and logs error
   */
  private async handleSaveFailedError(filePath: string): Promise<void> {
    const message = 'Failed to save the file. Cannot open in Typora.';
    await vscode.window.showErrorMessage(message);
    
    this.logError(
      ErrorType.SaveFailed,
      message,
      filePath
    );
  }

  /**
   * Handle Typora launch error
   * Shows error message and logs error with details
   */
  private async handleLaunchError(error: string | undefined, filePath: string): Promise<void> {
    const message = error || 'Failed to launch Typora. Please check that Typora is installed correctly.';
    await vscode.window.showErrorMessage(message);
    
    // Determine error type based on error message
    const errorType = error?.toLowerCase().includes('not found') 
      ? ErrorType.TyporaNotFound 
      : ErrorType.LaunchFailed;
    
    this.logError(
      errorType,
      message,
      filePath,
      error
    );
  }

  /**
   * Handle unexpected errors
   * Shows error message and logs error with stack trace
   */
  private async handleUnexpectedError(error: any): Promise<void> {
    const message = 'An unexpected error occurred while opening in Typora.';
    await vscode.window.showErrorMessage(message);
    
    this.logError(
      ErrorType.LaunchFailed,
      message,
      'Unknown',
      error.message,
      error.stack
    );
  }

  /**
   * Log error to output channel with detailed information
   * 
   * Log format:
   * [Timestamp] ERROR_TYPE
   * Message: <error message>
   * File: <file path>
   * Platform: <platform>
   * Details: <error details>
   * Stack: <stack trace if available>
   */
  private logError(
    errorType: ErrorType,
    message: string,
    filePath: string,
    details?: string,
    stack?: string
  ): void {
    const timestamp = new Date().toLocaleTimeString();
    const platform = this.getPlatformName();
    
    this.outputChannel.appendLine(`[${timestamp}] ${errorType}`);
    this.outputChannel.appendLine(`Message: ${message}`);
    this.outputChannel.appendLine(`File: ${filePath}`);
    this.outputChannel.appendLine(`Platform: ${platform}`);
    
    if (details) {
      this.outputChannel.appendLine(`Details: ${details}`);
    }
    
    if (stack) {
      this.outputChannel.appendLine(`Stack: ${stack}`);
    }
    
    this.outputChannel.appendLine(''); // Empty line for readability
  }

  /**
   * Get the platform name for logging
   */
  private getPlatformName(): string {
    switch (process.platform) {
      case 'win32':
        return 'Windows';
      case 'darwin':
        return 'macOS';
      case 'linux':
        return 'Linux';
      default:
        return process.platform;
    }
  }
}
