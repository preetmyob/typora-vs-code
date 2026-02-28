import * as vscode from 'vscode';
import { TextDocument } from 'vscode';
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
   * Orchestrates the complete workflow:
   * 1. Validate file is markdown
   * 2. Handle unsaved changes
   * 3. Launch Typora
   * 
   * Each step can fail and will display appropriate error messages
   */
  async executeOpenInTypora(): Promise<CommandResult | void> {
    try {
      // Step 1: Validate and get the markdown document
      const document = await this.validateAndGetDocument();
      if (!document) {
        return;
      }

      // Step 2: Process unsaved changes workflow
      const shouldContinue = await this.processUnsavedChanges(document);
      if (!shouldContinue) {
        return;
      }

      // Step 3: Launch Typora with the document
      return await this.launchTyporaWithDocument(document);

    } catch (error: any) {
      // Handle unexpected errors
      await this.handleUnexpectedError(error);
    }
  }

  /**
   * Validate that the active file is a markdown document
   * @returns The markdown document or undefined if validation fails
   */
  private async validateAndGetDocument(): Promise<TextDocument | undefined> {
    const document = this.fileValidator.getActiveMarkdownFile();
    if (!document) {
      await this.handleInvalidFileError();
      return undefined;
    }
    return document;
  }

  /**
   * Process unsaved changes workflow
   * Prompts user if needed and saves the document if requested
   * @param document The document to process
   * @returns true if workflow should continue, false if user cancelled
   */
  private async processUnsavedChanges(document: TextDocument): Promise<boolean> {
    const saveAction = await this.unsavedChangesHandler.handleUnsavedChanges(document);
    
    // If user cancelled, abort the operation
    if (saveAction === SaveAction.Cancel) {
      return false;
    }

    // If user chose to save, save the document
    if (saveAction === SaveAction.Save && document.isDirty) {
      const saveSuccess = await document.save();
      if (!saveSuccess) {
        await this.handleSaveFailedError(document.fileName);
        return false;
      }
    }

    return true;
  }

  /**
   * Launch Typora with the specified document
   * @param document The document to open in Typora
   * @returns The launch result
   */
  private async launchTyporaWithDocument(document: TextDocument): Promise<CommandResult | void> {
    const launchResult = await this.typoraLauncher.launch(document.fileName);
    
    if (!launchResult.success) {
      await this.handleLaunchError(launchResult.error, document.fileName);
      return launchResult;
    }

    return launchResult;
  }

  /**
   * Handle invalid file type error
   * Shows information message and logs error
   */
  private async handleInvalidFileError(): Promise<void> {
    const message = 'This command only works with markdown files. Please open a markdown file and try again.';
    await this.showInformationMessage(message);
    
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
    await this.showErrorMessage(message);
    
    this.logError(
      ErrorType.SaveFailed,
      message,
      filePath
    );
  }

  /**
   * Handle Typora launch error
   * Shows error message with action button and logs error with details
   */
  private async handleLaunchError(error: string | undefined, filePath: string): Promise<void> {
    const message = error || 'Failed to launch Typora. Please check that Typora is installed correctly.';
    
    // Determine error type based on error message
    const errorType = this.determineErrorType(error);
    
    // Show error with action button to open settings
    const action = await vscode.window.showErrorMessage(message, 'Open Settings');
    if (action === 'Open Settings') {
      await vscode.commands.executeCommand('workbench.action.openSettings', '@ext:typora-markdown-editor');
    }
    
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
    await this.showErrorMessage(message);
    
    this.logError(
      ErrorType.LaunchFailed,
      message,
      'Unknown',
      error.message,
      error.stack
    );
  }

  /**
   * Determine the error type based on the error message
   * @param error The error message
   * @returns The appropriate error type
   */
  private determineErrorType(error: string | undefined): ErrorType {
    if (!error) {
      return ErrorType.LaunchFailed;
    }
    
    const lowerError = error.toLowerCase();
    if (lowerError.includes('not found')) {
      return ErrorType.TyporaNotFound;
    }
    
    return ErrorType.LaunchFailed;
  }

  /**
   * Show an information message to the user
   * @param message The message to display
   */
  private async showInformationMessage(message: string): Promise<void> {
    await vscode.window.showInformationMessage(message);
  }

  /**
   * Show an error message to the user
   * @param message The message to display
   */
  private async showErrorMessage(message: string): Promise<void> {
    await vscode.window.showErrorMessage(message);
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
    const logEntry = this.formatLogEntry(errorType, message, filePath, details, stack);
    this.outputChannel.appendLine(logEntry);
    this.outputChannel.appendLine(''); // Empty line for readability
  }

  /**
   * Format a log entry with all relevant information
   * @param errorType The type of error
   * @param message The error message
   * @param filePath The file path where the error occurred
   * @param details Optional error details
   * @param stack Optional stack trace
   * @returns Formatted log entry
   */
  private formatLogEntry(
    errorType: ErrorType,
    message: string,
    filePath: string,
    details?: string,
    stack?: string
  ): string {
    const timestamp = this.getTimestamp();
    const platform = this.getPlatformName();
    
    let logEntry = `[${timestamp}] ${errorType}\n`;
    logEntry += `Message: ${message}\n`;
    logEntry += `File: ${filePath}\n`;
    logEntry += `Platform: ${platform}`;
    
    if (details) {
      logEntry += `\nDetails: ${details}`;
    }
    
    if (stack) {
      logEntry += `\nStack: ${stack}`;
    }
    
    return logEntry;
  }

  /**
   * Get the current timestamp for logging
   * @returns Formatted timestamp string
   */
  private getTimestamp(): string {
    return new Date().toLocaleTimeString();
  }

  /**
   * Get the platform name for logging
   * @returns Human-readable platform name
   */
  private getPlatformName(): string {
    const platformMap: Record<string, string> = {
      'win32': 'Windows',
      'darwin': 'macOS',
      'linux': 'Linux'
    };
    
    return platformMap[process.platform] || process.platform;
  }
}
