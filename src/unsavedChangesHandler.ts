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

    // Display prompt asking user what to do with unsaved changes
    const choice = await vscode.window.showInformationMessage(
      'This file has unsaved changes. What would you like to do?',
      'Save',
      'Discard',
      'Cancel'
    );

    // Handle user's choice
    switch (choice) {
      case 'Save':
        // Attempt to save the document
        const saveSuccess = await document.save();
        
        if (!saveSuccess) {
          // Save failed - display error and cancel operation
          await vscode.window.showErrorMessage(
            'Failed to save the file. Cannot open in Typora.'
          );
          return SaveAction.Cancel;
        }
        
        return SaveAction.Save;

      case 'Discard':
        // User wants to discard changes and proceed with last saved version
        return SaveAction.Discard;

      case 'Cancel':
        // User explicitly cancelled
        return SaveAction.Cancel;

      default:
        // Prompt was dismissed without selection - treat as cancel
        return SaveAction.Cancel;
    }
  }
}
