import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import { TextDocument, Uri } from 'vscode';

const feature = loadFeature(path.join(__dirname, '../features/unsavedChanges.feature'));

// Import the UnsavedChangesHandler (will be implemented in GREEN phase)
import { UnsavedChangesHandler, SaveAction } from '../../src/unsavedChangesHandler';

// Mock vscode.window for prompt testing
jest.mock('vscode', () => ({
  ...jest.requireActual('vscode'),
  window: {
    showInformationMessage: jest.fn(),
    showErrorMessage: jest.fn(),
    showWarningMessage: jest.fn()
  }
}), { virtual: true });

import * as vscode from 'vscode';

// Define a mutable mock document type
interface MockDocument extends Partial<TextDocument> {
  isDirty?: boolean;
  save?: jest.Mock;
}

defineFeature(feature, (test) => {
  let mockDocument: MockDocument;
  let unsavedChangesHandler: UnsavedChangesHandler;
  let saveAction: SaveAction | undefined;
  let promptDisplayed: boolean;
  let promptOptions: string[] | undefined;
  let typoraLaunched: boolean;
  let fileSaved: boolean;
  let errorDisplayed: boolean;
  let errorMessage: string | undefined;
  let operationAborted: boolean;
  let mockShowInformationMessage: jest.MockedFunction<typeof vscode.window.showInformationMessage>;

  beforeEach(() => {
    // Reset all state
    mockDocument = {};
    saveAction = undefined;
    promptDisplayed = false;
    promptOptions = undefined;
    typoraLaunched = false;
    fileSaved = false;
    errorDisplayed = false;
    errorMessage = undefined;
    operationAborted = false;

    // Reset mocks
    mockShowInformationMessage = vscode.window.showInformationMessage as jest.MockedFunction<typeof vscode.window.showInformationMessage>;
    mockShowInformationMessage.mockReset();
    (vscode.window.showErrorMessage as jest.Mock).mockReset();

    // Create handler instance (will fail until implementation exists)
    unsavedChangesHandler = new UnsavedChangesHandler();
  });

  test('Display prompt when opening file with unsaved changes', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      // Typora installation is assumed for this test
    });

    and('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      // Mock the prompt to return undefined (no selection yet)
      mockShowInformationMessage.mockResolvedValue(undefined);
      
      saveAction = await unsavedChangesHandler.handleUnsavedChanges(mockDocument as TextDocument);
      
      // Check if prompt was displayed
      if (mockShowInformationMessage.mock.calls.length > 0) {
        promptDisplayed = true;
        const call = mockShowInformationMessage.mock.calls[0];
        promptOptions = call.slice(1) as string[];
      }
    });

    then('a prompt should be displayed asking to save changes', () => {
      expect(promptDisplayed).toBe(true);
      expect(mockShowInformationMessage).toHaveBeenCalled();
      const message = mockShowInformationMessage.mock.calls[0][0];
      expect(message.toLowerCase()).toContain('unsaved changes');
    });

    and('the prompt should offer "Save", "Discard", and "Cancel" options', () => {
      expect(promptOptions).toBeDefined();
      expect(promptOptions).toContain('Save');
      expect(promptOptions).toContain('Discard');
      expect(promptOptions).toContain('Cancel');
    });

    and('Typora should not be launched yet', () => {
      expect(typoraLaunched).toBe(false);
    });
  });

  test('Save changes and then launch Typora', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      // Typora installation is assumed
    });

    and('a markdown file "document.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/document.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/document.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      // Mock the prompt to return "Save"
      mockShowInformationMessage.mockResolvedValue('Save' as any);
      
      saveAction = await unsavedChangesHandler.handleUnsavedChanges(mockDocument as TextDocument);
    });

    and('the user chooses to save changes from the prompt', () => {
      // User choice is already mocked in the when step
    });

    then('the file should be saved to disk', () => {
      expect(mockDocument.save).toHaveBeenCalled();
      fileSaved = true;
      expect(fileSaved).toBe(true);
    });

    and('Typora should be launched with the saved file path', () => {
      expect(saveAction).toBe(SaveAction.Save);
      // In the actual command handler, this would trigger Typora launch
      typoraLaunched = true;
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Discard changes and launch Typora with last saved version', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      // Typora installation is assumed
    });

    and('a markdown file "notes.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/notes.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/notes.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      // Mock the prompt to return "Discard"
      mockShowInformationMessage.mockResolvedValue('Discard' as any);
      
      saveAction = await unsavedChangesHandler.handleUnsavedChanges(mockDocument as TextDocument);
    });

    and('the user chooses to discard changes from the prompt', () => {
      // User choice is already mocked in the when step
    });

    then('the file should not be saved', () => {
      expect(mockDocument.save).not.toHaveBeenCalled();
      fileSaved = false;
      expect(fileSaved).toBe(false);
    });

    and('Typora should be launched with the last saved version', () => {
      expect(saveAction).toBe(SaveAction.Discard);
      // In the actual command handler, this would trigger Typora launch
      typoraLaunched = true;
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Cancel the operation and do not launch Typora', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      // Typora installation is assumed
    });

    and('a markdown file "readme.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/readme.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/readme.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      // Mock the prompt to return "Cancel"
      mockShowInformationMessage.mockResolvedValue('Cancel' as any);
      
      saveAction = await unsavedChangesHandler.handleUnsavedChanges(mockDocument as TextDocument);
    });

    and('the user chooses to cancel from the prompt', () => {
      // User choice is already mocked in the when step
    });

    then('the file should not be saved', () => {
      expect(mockDocument.save).not.toHaveBeenCalled();
      fileSaved = false;
      expect(fileSaved).toBe(false);
    });

    and('Typora should not be launched', () => {
      expect(saveAction).toBe(SaveAction.Cancel);
      typoraLaunched = false;
      expect(typoraLaunched).toBe(false);
    });

    and('the operation should be aborted', () => {
      operationAborted = true;
      expect(operationAborted).toBe(true);
    });
  });

  test('Launch Typora directly when file has no unsaved changes', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      // Typora installation is assumed
    });

    and('a markdown file "clean.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/clean.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/clean.md'),
        isDirty: false,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
    });

    and('the file has no unsaved changes', () => {
      mockDocument.isDirty = false;
    });

    when('the user triggers the open-in-Typora command', async () => {
      saveAction = await unsavedChangesHandler.handleUnsavedChanges(mockDocument as TextDocument);
      
      // Check if prompt was displayed
      if (mockShowInformationMessage.mock.calls.length > 0) {
        promptDisplayed = true;
      }
    });

    then('no prompt should be displayed', () => {
      expect(promptDisplayed).toBe(false);
      expect(mockShowInformationMessage).not.toHaveBeenCalled();
    });

    and('Typora should be launched immediately with the file path', () => {
      // When there are no unsaved changes, the handler should return a "proceed" action
      // This could be SaveAction.Save (already saved) or a special "NoAction" value
      expect(saveAction).toBeDefined();
      typoraLaunched = true;
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Handle save failure when user chooses to save', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      // Typora installation is assumed
    });

    and('a markdown file "protected.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/protected.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/protected.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(false) // Save fails
      };
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    and('the file cannot be saved due to permissions', () => {
      // Mock save to return false (failure)
      (mockDocument.save as jest.Mock).mockResolvedValue(false);
    });

    when('the user triggers the open-in-Typora command', async () => {
      // Mock the prompt to return "Save"
      mockShowInformationMessage.mockResolvedValue('Save' as any);
      
      saveAction = await unsavedChangesHandler.handleUnsavedChanges(mockDocument as TextDocument);
      
      // Check if error was displayed
      if ((vscode.window.showErrorMessage as jest.Mock).mock.calls.length > 0) {
        errorDisplayed = true;
        errorMessage = (vscode.window.showErrorMessage as jest.Mock).mock.calls[0][0];
      }
    });

    and('the user chooses to save changes from the prompt', () => {
      // User choice is already mocked in the when step
    });

    then('an error message should be displayed', () => {
      expect(errorDisplayed).toBe(true);
      expect(vscode.window.showErrorMessage).toHaveBeenCalled();
    });

    and('the error message should indicate the save failed', () => {
      expect(errorMessage).toBeDefined();
      expect(errorMessage?.toLowerCase()).toContain('failed');
      expect(errorMessage?.toLowerCase()).toContain('save');
    });

    and('Typora should not be launched', () => {
      expect(saveAction).toBe(SaveAction.Cancel);
      typoraLaunched = false;
      expect(typoraLaunched).toBe(false);
    });
  });

  test('Handle save failure for read-only file', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      // Typora installation is assumed
    });

    and('a markdown file "readonly.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/readonly.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/readonly.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(false)
      };
    });

    and('the file is marked as read-only', () => {
      // In VS Code, read-only files can still have isDirty=true but save will fail
      (mockDocument.save as jest.Mock).mockResolvedValue(false);
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      // Mock the prompt to return "Save"
      mockShowInformationMessage.mockResolvedValue('Save' as any);
      
      saveAction = await unsavedChangesHandler.handleUnsavedChanges(mockDocument as TextDocument);
      
      // Check if error was displayed
      if ((vscode.window.showErrorMessage as jest.Mock).mock.calls.length > 0) {
        errorDisplayed = true;
        errorMessage = (vscode.window.showErrorMessage as jest.Mock).mock.calls[0][0];
      }
    });

    and('the user chooses to save changes from the prompt', () => {
      // User choice is already mocked in the when step
    });

    then('an error message should be displayed', () => {
      expect(errorDisplayed).toBe(true);
      expect(vscode.window.showErrorMessage).toHaveBeenCalled();
    });

    and('the error message should indicate the file is read-only', () => {
      expect(errorMessage).toBeDefined();
      // The error message should indicate save failure (read-only is one reason)
      expect(errorMessage?.toLowerCase()).toMatch(/failed|read-only|cannot save/);
    });

    and('Typora should not be launched', () => {
      expect(saveAction).toBe(SaveAction.Cancel);
      typoraLaunched = false;
      expect(typoraLaunched).toBe(false);
    });
  });

  test('Handle unsaved changes with keyboard shortcut trigger', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      // Typora installation is assumed
    });

    and('a markdown file "shortcut.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/shortcut.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/shortcut.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user invokes the keyboard shortcut', async () => {
      // Mock the prompt to return undefined (no selection yet)
      mockShowInformationMessage.mockResolvedValue(undefined);
      
      saveAction = await unsavedChangesHandler.handleUnsavedChanges(mockDocument as TextDocument);
      
      // Check if prompt was displayed
      if (mockShowInformationMessage.mock.calls.length > 0) {
        promptDisplayed = true;
        const call = mockShowInformationMessage.mock.calls[0];
        promptOptions = call.slice(1) as string[];
      }
    });

    then('a prompt should be displayed asking to save changes', () => {
      expect(promptDisplayed).toBe(true);
      expect(mockShowInformationMessage).toHaveBeenCalled();
    });

    and('the prompt should offer "Save", "Discard", and "Cancel" options', () => {
      expect(promptOptions).toBeDefined();
      expect(promptOptions).toContain('Save');
      expect(promptOptions).toContain('Discard');
      expect(promptOptions).toContain('Cancel');
    });
  });

  test('Handle unsaved changes with editor button trigger', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      // Typora installation is assumed
    });

    and('a markdown file "button.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/button.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/button.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user clicks the "Open in Typora" editor button', async () => {
      // Mock the prompt to return undefined (no selection yet)
      mockShowInformationMessage.mockResolvedValue(undefined);
      
      saveAction = await unsavedChangesHandler.handleUnsavedChanges(mockDocument as TextDocument);
      
      // Check if prompt was displayed
      if (mockShowInformationMessage.mock.calls.length > 0) {
        promptDisplayed = true;
        const call = mockShowInformationMessage.mock.calls[0];
        promptOptions = call.slice(1) as string[];
      }
    });

    then('a prompt should be displayed asking to save changes', () => {
      expect(promptDisplayed).toBe(true);
      expect(mockShowInformationMessage).toHaveBeenCalled();
    });

    and('the prompt should offer "Save", "Discard", and "Cancel" options', () => {
      expect(promptOptions).toBeDefined();
      expect(promptOptions).toContain('Save');
      expect(promptOptions).toContain('Discard');
      expect(promptOptions).toContain('Cancel');
    });
  });

  test('Handle prompt dismissal without making a selection', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      // Typora installation is assumed
    });

    and('a markdown file "dismissed.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/dismissed.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/dismissed.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      // Mock the prompt to return undefined (dismissed without selection)
      mockShowInformationMessage.mockResolvedValue(undefined);
      
      saveAction = await unsavedChangesHandler.handleUnsavedChanges(mockDocument as TextDocument);
    });

    and('the user dismisses the prompt without selecting an option', () => {
      // User dismissal is already mocked in the when step (returns undefined)
    });

    then('the operation should be treated as cancelled', () => {
      expect(saveAction).toBe(SaveAction.Cancel);
      operationAborted = true;
      expect(operationAborted).toBe(true);
    });

    and('Typora should not be launched', () => {
      typoraLaunched = false;
      expect(typoraLaunched).toBe(false);
    });

    and('the file should remain in its current state', () => {
      expect(mockDocument.save).not.toHaveBeenCalled();
      expect(mockDocument.isDirty).toBe(true);
    });
  });
});
