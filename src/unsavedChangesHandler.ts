import * as vscode from 'vscode';

/**
 * Enum representing the user's choice when handling unsaved changes
 */
export enum SaveAction {
  Save,
  Discard,
  Cancel
}

/**
 * Interface for handling unsaved changes in documents
 */
export interface IUnsavedChangesHandler {
  handleUnsavedChanges(document: vscode.TextDocument): Promise<SaveAction>;
}

/**
 * Constants for prompt messages and button labels
 */
const PROMPT_MESSAGES = {
  UNSAVED_CHANGES: 'This file has unsaved changes. What would you like to do?',
  SAVE_FAILED: 'Failed to save the file. Cannot open in Typora.',
} as const;

const PROMPT_BUTTONS = {
  SAVE: 'Save',
  DISCARD: 'Discard',
  CANCEL: 'Cancel',
} as const;

/**
 * Implementation of UnsavedChangesHandler that prompts the user
 * when a document has unsaved changes
 */
export class UnsavedChangesHandler implements IUnsavedChangesHandler {
  /**
   * Handles unsaved changes in a document by prompting the user if necessary
   * @param document The document to check for unsaved changes
   * @returns SaveAction indicating the user's choice
   */
  async handleUnsavedChanges(document: vscode.TextDocument): Promise<SaveAction> {
    // If the document has no unsaved changes, proceed immediately
    if (!document.isDirty) {
      return SaveAction.Save; // No action needed, can proceed
    }

    // Display prompt and get user's choice
    const choice = await this.promptUserForAction();

    // Process the user's choice
    return await this.processUserChoice(choice, document);
  }

  /**
   * Displays a prompt asking the user what to do with unsaved changes
   * @returns The user's choice as a string, or undefined if dismissed
   */
  private async promptUserForAction(): Promise<string | undefined> {
    return await vscode.window.showInformationMessage(
      PROMPT_MESSAGES.UNSAVED_CHANGES,
      PROMPT_BUTTONS.SAVE,
      PROMPT_BUTTONS.DISCARD,
      PROMPT_BUTTONS.CANCEL
    );
  }

  /**
   * Processes the user's choice from the prompt
   * @param choice The user's choice from the prompt
   * @param document The document to save if user chose to save
   * @returns SaveAction indicating the result
   */
  private async processUserChoice(
    choice: string | undefined,
    document: vscode.TextDocument
  ): Promise<SaveAction> {
    switch (choice) {
      case PROMPT_BUTTONS.SAVE:
        return await this.handleSaveAction(document);

      case PROMPT_BUTTONS.DISCARD:
        return SaveAction.Discard;

      case PROMPT_BUTTONS.CANCEL:
        return SaveAction.Cancel;

      default:
        // Prompt was dismissed without selection - treat as cancel
        return SaveAction.Cancel;
    }
  }

  /**
   * Handles the save action by attempting to save the document
   * @param document The document to save
   * @returns SaveAction.Save if successful, SaveAction.Cancel if save failed
   */
  private async handleSaveAction(document: vscode.TextDocument): Promise<SaveAction> {
    const saveSuccess = await document.save();

    if (!saveSuccess) {
      await this.showSaveFailedError();
      return SaveAction.Cancel;
    }

    return SaveAction.Save;
  }

  /**
   * Displays an error message when save fails
   */
  private async showSaveFailedError(): Promise<void> {
    await vscode.window.showErrorMessage(PROMPT_MESSAGES.SAVE_FAILED);
  }
}
