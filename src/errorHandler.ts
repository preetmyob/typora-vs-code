import * as vscode from 'vscode';

/**
 * Enum representing different types of errors that can occur in the extension
 */
export enum ErrorType {
  TyporaNotFound = 'TYPORA_NOT_FOUND',
  InvalidFile = 'INVALID_FILE',
  LaunchFailed = 'LAUNCH_FAILED',
  SaveFailed = 'SAVE_FAILED',
  ConfigurationError = 'CONFIGURATION_ERROR',
  UnexpectedError = 'UNEXPECTED_ERROR'
}

/**
 * Interface representing an extension error with type, message, and details
 */
export interface ExtensionError {
  type: ErrorType;
  message: string;
  details?: string;
  filePath?: string;
  platform?: string;
  configuration?: any;
  stackTrace?: string;
}

/**
 * Error handler for the Typora Markdown Editor extension
 * Provides centralized error handling, logging, and user notifications
 */
export class ErrorHandler {
  private outputChannel: vscode.OutputChannel;

  constructor(outputChannel: vscode.OutputChannel) {
    this.outputChannel = outputChannel;
  }

  /**
   * Handle an extension error by logging and displaying appropriate notifications
   */
  async handleError(error: ExtensionError): Promise<void> {
    // Log the error
    this.logError(error);

    // Display appropriate notification based on error type
    switch (error.type) {
      case ErrorType.TyporaNotFound:
        await this.showTyporaNotFoundError(error);
        break;
      case ErrorType.InvalidFile:
        await this.showInvalidFileError(error);
        break;
      case ErrorType.LaunchFailed:
        await this.showLaunchFailedError(error);
        break;
      case ErrorType.SaveFailed:
        await this.showSaveFailedError(error);
        break;
      case ErrorType.ConfigurationError:
        await this.showConfigurationError(error);
        break;
      case ErrorType.UnexpectedError:
        await this.showUnexpectedError(error);
        break;
    }
  }

  /**
   * Log error to output channel with timestamp and context
   */
  private logError(error: ExtensionError): void {
    const timestamp = new Date().toISOString();
    const logEntry = [
      `[${timestamp}] [${error.type}] ${error.message}`,
      error.details ? `Details: ${error.details}` : '',
      error.filePath ? `File: ${error.filePath}` : '',
      error.platform ? `Platform: ${error.platform}` : '',
      error.configuration ? `Configuration: ${JSON.stringify(error.configuration)}` : '',
      error.stackTrace ? `Stack Trace:\n${error.stackTrace}` : ''
    ].filter(line => line).join('\n');

    this.outputChannel.appendLine(logEntry);
    this.outputChannel.appendLine(''); // Empty line for readability
  }

  /**
   * Show Typora not found error notification
   */
  private async showTyporaNotFoundError(error: ExtensionError): Promise<void> {
    const message = 'Typora not found. Please install Typora or configure a custom path in settings.';
    const action = await vscode.window.showErrorMessage(message, 'Open Settings');
    
    if (action === 'Open Settings') {
      await vscode.commands.executeCommand('workbench.action.openSettings', '@ext:typora-markdown-editor');
    }
  }

  /**
   * Show invalid file type error notification
   */
  private async showInvalidFileError(error: ExtensionError): Promise<void> {
    await vscode.window.showInformationMessage(error.message);
  }

  /**
   * Show launch failed error notification
   */
  private async showLaunchFailedError(error: ExtensionError): Promise<void> {
    const message = 'Failed to launch Typora. Please check your Typora installation.';
    const action = await vscode.window.showErrorMessage(message, 'Open Settings');
    
    if (action === 'Open Settings') {
      await vscode.commands.executeCommand('workbench.action.openSettings', '@ext:typora-markdown-editor');
    }
  }

  /**
   * Show save failed error notification
   */
  private async showSaveFailedError(error: ExtensionError): Promise<void> {
    const message = 'Failed to save file. Cannot open in Typora.';
    await vscode.window.showErrorMessage(message);
  }

  /**
   * Show configuration error notification
   */
  private async showConfigurationError(error: ExtensionError): Promise<void> {
    const message = error.message || 'Configuration error occurred.';
    await vscode.window.showWarningMessage(message);
  }

  /**
   * Show unexpected error notification
   */
  private async showUnexpectedError(error: ExtensionError): Promise<void> {
    const message = 'An unexpected error occurred. Check the output channel for details.';
    const action = await vscode.window.showErrorMessage(message, 'Show Output');
    
    if (action === 'Show Output') {
      this.outputChannel.show();
    }
  }

  /**
   * Create an ExtensionError from a standard Error object
   */
  static fromError(error: Error, type: ErrorType = ErrorType.UnexpectedError): ExtensionError {
    return {
      type,
      message: error.message,
      stackTrace: error.stack
    };
  }

  /**
   * Create a Typora not found error
   */
  static createTyporaNotFoundError(details?: string, configuration?: any): ExtensionError {
    return {
      type: ErrorType.TyporaNotFound,
      message: 'Typora not found',
      details,
      configuration,
      platform: process.platform
    };
  }

  /**
   * Create an invalid file error
   */
  static createInvalidFileError(message: string, filePath?: string): ExtensionError {
    return {
      type: ErrorType.InvalidFile,
      message,
      filePath
    };
  }

  /**
   * Create a launch failed error
   */
  static createLaunchFailedError(details: string, filePath?: string): ExtensionError {
    return {
      type: ErrorType.LaunchFailed,
      message: 'Failed to launch Typora',
      details,
      filePath,
      platform: process.platform
    };
  }

  /**
   * Create a save failed error
   */
  static createSaveFailedError(filePath: string, details?: string): ExtensionError {
    return {
      type: ErrorType.SaveFailed,
      message: 'Failed to save file',
      details,
      filePath
    };
  }

  /**
   * Create a configuration error
   */
  static createConfigurationError(message: string, configuration?: any): ExtensionError {
    return {
      type: ErrorType.ConfigurationError,
      message,
      configuration
    };
  }
}
