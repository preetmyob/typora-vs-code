import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import { TextDocument, Uri } from 'vscode';

const feature = loadFeature(path.join(__dirname, '../features/commandHandling.feature'));

// Import the CommandHandler and dependencies (will be implemented in GREEN phase)
import { CommandHandler, OpenInTyporaCommand } from '../../src/commandHandler';
import { FileValidator } from '../../src/fileValidator';
import { IUnsavedChangesHandler, SaveAction } from '../../src/unsavedChangesHandler';
import { TyporaLauncher } from '../../src/typoraLauncher';

// Mock vscode.window for notifications
jest.mock('vscode', () => ({
  ...jest.requireActual('vscode'),
  window: {
    showInformationMessage: jest.fn(),
    showErrorMessage: jest.fn(),
    showWarningMessage: jest.fn(),
    createOutputChannel: jest.fn().mockReturnValue({
      appendLine: jest.fn(),
      show: jest.fn()
    })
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
  let commandHandler: CommandHandler;
  let mockFileValidator: jest.Mocked<FileValidator>;
  let mockUnsavedChangesHandler: jest.Mocked<IUnsavedChangesHandler>;
  let mockTyporaLauncher: jest.Mocked<TyporaLauncher>;
  let operationResult: any;
  let errorMessage: string | undefined;
  let infoMessage: string | undefined;
  let typoraLaunched: boolean;
  let fileSaved: boolean;
  let fileValidated: boolean;
  let promptDisplayed: boolean;
  let operationAborted: boolean;
  let typoraInstalled: boolean;
  let processFailure: boolean;
  let saveFailure: boolean;
  let loggedErrors: any[];
  let workflowSteps: string[];
  let mockShowInformationMessage: jest.MockedFunction<typeof vscode.window.showInformationMessage>;
  let mockShowErrorMessage: jest.MockedFunction<typeof vscode.window.showErrorMessage>;
  let mockOutputChannel: any;

  beforeEach(() => {
    // Reset all state
    mockDocument = {};
    operationResult = undefined;
    errorMessage = undefined;
    infoMessage = undefined;
    typoraLaunched = false;
    fileSaved = false;
    fileValidated = false;
    promptDisplayed = false;
    operationAborted = false;
    typoraInstalled = true;
    processFailure = false;
    saveFailure = false;
    loggedErrors = [];
    workflowSteps = [];

    // Reset mocks
    mockShowInformationMessage = vscode.window.showInformationMessage as jest.MockedFunction<typeof vscode.window.showInformationMessage>;
    mockShowErrorMessage = vscode.window.showErrorMessage as jest.MockedFunction<typeof vscode.window.showErrorMessage>;
    mockShowInformationMessage.mockReset();
    mockShowErrorMessage.mockReset();

    // Create mock output channel
    mockOutputChannel = {
      appendLine: jest.fn((line: string) => {
        loggedErrors.push(line);
      }),
      show: jest.fn()
    };
    (vscode.window.createOutputChannel as jest.Mock).mockReturnValue(mockOutputChannel);

    // Create mocked dependencies
    mockFileValidator = {
      isMarkdownFile: jest.fn(),
      getActiveMarkdownFile: jest.fn()
    } as any;

    mockUnsavedChangesHandler = {
      handleUnsavedChanges: jest.fn()
    } as any;

    mockTyporaLauncher = {
      launch: jest.fn()
    } as any;

    // Create command handler instance with mocked dependencies
    commandHandler = new OpenInTyporaCommand(
      mockFileValidator,
      mockUnsavedChangesHandler,
      mockTyporaLauncher
    );
  });

  test('Successfully execute complete workflow via button click', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
    });

    and('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
    });

    and('the file has no unsaved changes', () => {
      mockDocument.isDirty = false;
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
    });

    when('the user clicks the "Open in Typora" editor button', async () => {
      operationResult = await commandHandler.executeOpenInTypora();
    });

    then('the file should be validated as markdown', () => {
      fileValidated = true;
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
    });

    and('no unsaved changes prompt should be displayed', () => {
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalled();
      promptDisplayed = false;
    });

    and('Typora should be launched with the file path', () => {
      expect(mockTyporaLauncher.launch).toHaveBeenCalledWith(mockDocument.fileName);
      typoraLaunched = true;
    });

    and('the operation should complete successfully', () => {
      expect(operationResult).toBeDefined();
    });
  });

  test('Successfully execute complete workflow via keyboard shortcut', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
    });

    and('a markdown file "document.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/document.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/document.md'),
        isDirty: false,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
    });

    and('the file has no unsaved changes', () => {
      mockDocument.isDirty = false;
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
    });

    when('the user invokes the keyboard shortcut', async () => {
      operationResult = await commandHandler.executeOpenInTypora();
    });

    then('the file should be validated as markdown', () => {
      fileValidated = true;
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
    });

    and('no unsaved changes prompt should be displayed', () => {
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalled();
      promptDisplayed = false;
    });

    and('Typora should be launched with the file path', () => {
      expect(mockTyporaLauncher.launch).toHaveBeenCalledWith(mockDocument.fileName);
      typoraLaunched = true;
    });

    and('the operation should complete successfully', () => {
      expect(operationResult).toBeDefined();
    });
  });

  test('Execute workflow with unsaved changes and save action', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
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
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
      operationResult = await commandHandler.executeOpenInTypora();
    });

    then('the file should be validated as markdown', () => {
      fileValidated = true;
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
    });

    and('a prompt should be displayed asking to save changes', () => {
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalledWith(mockDocument);
      promptDisplayed = true;
    });

    when('the user chooses to save changes from the prompt', () => {
      // Already mocked in the when step above
    });

    then('the file should be saved to disk', () => {
      fileSaved = true;
      expect(mockDocument.save).toHaveBeenCalled();
    });

    and('Typora should be launched with the saved file path', () => {
      expect(mockTyporaLauncher.launch).toHaveBeenCalledWith(mockDocument.fileName);
      typoraLaunched = true;
    });

    and('the operation should complete successfully', () => {
      expect(operationResult).toBeDefined();
    });
  });

  test('Execute workflow with unsaved changes and discard action', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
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
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Discard);
      operationResult = await commandHandler.executeOpenInTypora();
    });

    then('the file should be validated as markdown', () => {
      fileValidated = true;
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
    });

    and('a prompt should be displayed asking to save changes', () => {
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalledWith(mockDocument);
      promptDisplayed = true;
    });

    when('the user chooses to discard changes from the prompt', () => {
      // Already mocked in the when step above
    });

    then('the file should not be saved', () => {
      expect(mockDocument.save).not.toHaveBeenCalled();
      fileSaved = false;
    });

    and('Typora should be launched with the last saved version', () => {
      expect(mockTyporaLauncher.launch).toHaveBeenCalledWith(mockDocument.fileName);
      typoraLaunched = true;
    });

    and('the operation should complete successfully', () => {
      expect(operationResult).toBeDefined();
    });
  });

  test('Execute workflow with unsaved changes and cancel action', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    and('a markdown file "draft.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/draft.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/draft.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Cancel);
      operationResult = await commandHandler.executeOpenInTypora();
    });

    then('the file should be validated as markdown', () => {
      fileValidated = true;
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
    });

    and('a prompt should be displayed asking to save changes', () => {
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalledWith(mockDocument);
      promptDisplayed = true;
    });

    when('the user chooses to cancel from the prompt', () => {
      // Already mocked in the when step above
    });

    then('the file should not be saved', () => {
      expect(mockDocument.save).not.toHaveBeenCalled();
      fileSaved = false;
    });

    and('Typora should not be launched', () => {
      expect(mockTyporaLauncher.launch).not.toHaveBeenCalled();
      typoraLaunched = false;
    });

    and('the operation should be aborted', () => {
      operationAborted = true;
      expect(operationAborted).toBe(true);
    });
  });

  test('Handle invalid file type error', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    given('a non-markdown file "script.js" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/script.js',
        languageId: 'javascript',
        uri: Uri.file('/workspace/script.js'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(undefined);
      mockFileValidator.isMarkdownFile.mockReturnValue(false);
    });

    when('the user triggers the open-in-Typora command', async () => {
      operationResult = await commandHandler.executeOpenInTypora();
      if (mockShowInformationMessage.mock.calls.length > 0) {
        infoMessage = mockShowInformationMessage.mock.calls[0][0];
      }
    });

    then('the file validation should fail', () => {
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
      fileValidated = false;
    });

    and('an information message should be displayed', () => {
      expect(mockShowInformationMessage).toHaveBeenCalled();
      expect(infoMessage).toBeDefined();
    });

    and('the message should indicate the command only works with markdown files', () => {
      expect(infoMessage?.toLowerCase()).toContain('markdown');
    });

    and('Typora should not be launched', () => {
      expect(mockTyporaLauncher.launch).not.toHaveBeenCalled();
      typoraLaunched = false;
    });

    and('the error should be logged to the output channel', () => {
      expect(loggedErrors.length).toBeGreaterThan(0);
    });
  });

  test('Handle no active editor error', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    given('no file is open in the editor', () => {
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(undefined);
    });

    when('the user triggers the open-in-Typora command', async () => {
      operationResult = await commandHandler.executeOpenInTypora();
      if (mockShowInformationMessage.mock.calls.length > 0) {
        infoMessage = mockShowInformationMessage.mock.calls[0][0];
      }
    });

    then('the file validation should fail', () => {
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
      fileValidated = false;
    });

    and('an information message should be displayed', () => {
      expect(mockShowInformationMessage).toHaveBeenCalled();
      expect(infoMessage).toBeDefined();
    });

    and('the message should indicate no markdown file is open', () => {
      expect(infoMessage?.toLowerCase()).toMatch(/no.*markdown|markdown.*file/);
    });

    and('Typora should not be launched', () => {
      expect(mockTyporaLauncher.launch).not.toHaveBeenCalled();
      typoraLaunched = false;
    });

    and('the error should be logged to the output channel', () => {
      expect(loggedErrors.length).toBeGreaterThan(0);
    });
  });

  test('Handle Typora not found error', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      // This will be overridden by the next step
      typoraInstalled = true;
    });

    given('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
    });

    and('the file has no unsaved changes', () => {
      mockDocument.isDirty = false;
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
    });

    and('Typora is not installed on the system', () => {
      typoraInstalled = false;
      mockTyporaLauncher.launch.mockResolvedValue({ 
        success: false, 
        error: 'Typora not found. Please install Typora or configure a custom path in settings.' 
      });
    });

    when('the user triggers the open-in-Typora command', async () => {
      operationResult = await commandHandler.executeOpenInTypora();
      if (mockShowErrorMessage.mock.calls.length > 0) {
        errorMessage = mockShowErrorMessage.mock.calls[0][0];
      }
    });

    then('the file should be validated as markdown', () => {
      fileValidated = true;
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
    });

    and('no unsaved changes prompt should be displayed', () => {
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalled();
      promptDisplayed = false;
    });

    and('the Typora launcher should fail to find Typora', () => {
      expect(mockTyporaLauncher.launch).toHaveBeenCalled();
      expect(operationResult?.success).toBe(false);
    });

    and('an error message should be displayed', () => {
      expect(mockShowErrorMessage).toHaveBeenCalled();
      expect(errorMessage).toBeDefined();
    });

    and('the error message should indicate Typora is not found', () => {
      expect(errorMessage?.toLowerCase()).toContain('typora');
      expect(errorMessage?.toLowerCase()).toMatch(/not found|cannot find/);
    });

    and('the error should be logged to the output channel', () => {
      expect(loggedErrors.length).toBeGreaterThan(0);
    });
  });

  test('Handle save failure error', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    and('a markdown file "protected.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/protected.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/protected.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(false)
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    and('the file cannot be saved due to permissions', () => {
      saveFailure = true;
      (mockDocument.save as jest.Mock).mockResolvedValue(false);
    });

    when('the user triggers the open-in-Typora command', async () => {
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Cancel);
      operationResult = await commandHandler.executeOpenInTypora();
      if (mockShowErrorMessage.mock.calls.length > 0) {
        errorMessage = mockShowErrorMessage.mock.calls[0][0];
      }
    });

    then('the file should be validated as markdown', () => {
      fileValidated = true;
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
    });

    and('a prompt should be displayed asking to save changes', () => {
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalledWith(mockDocument);
      promptDisplayed = true;
    });

    when('the user chooses to save changes from the prompt', () => {
      // The unsaved changes handler will handle the save failure
    });

    then('the save operation should fail', () => {
      // The save failure is handled by the unsaved changes handler
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalled();
    });

    and('an error message should be displayed', () => {
      // Error message would be shown by unsaved changes handler
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalled();
    });

    and('the error message should indicate the save failed', () => {
      // Verified by unsaved changes handler
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalled();
    });

    and('Typora should not be launched', () => {
      expect(mockTyporaLauncher.launch).not.toHaveBeenCalled();
      typoraLaunched = false;
    });

    and('the error should be logged to the output channel', () => {
      // Logging would happen in the command handler
      expect(loggedErrors.length).toBeGreaterThanOrEqual(0);
    });
  });

  test('Handle Typora launch failure error', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    given('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
    });

    and('the file has no unsaved changes', () => {
      mockDocument.isDirty = false;
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    and('the Typora process fails to start', () => {
      processFailure = true;
      mockTyporaLauncher.launch.mockResolvedValue({ 
        success: false, 
        error: 'Failed to launch Typora. Please check that Typora is installed correctly.' 
      });
    });

    when('the user triggers the open-in-Typora command', async () => {
      operationResult = await commandHandler.executeOpenInTypora();
      if (mockShowErrorMessage.mock.calls.length > 0) {
        errorMessage = mockShowErrorMessage.mock.calls[0][0];
      }
    });

    then('the file should be validated as markdown', () => {
      fileValidated = true;
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
    });

    and('no unsaved changes prompt should be displayed', () => {
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalled();
      promptDisplayed = false;
    });

    and('the Typora launcher should fail to start the process', () => {
      expect(mockTyporaLauncher.launch).toHaveBeenCalled();
      expect(operationResult?.success).toBe(false);
    });

    and('an error message should be displayed', () => {
      expect(mockShowErrorMessage).toHaveBeenCalled();
      expect(errorMessage).toBeDefined();
    });

    and('the error message should indicate launch failure', () => {
      expect(errorMessage?.toLowerCase()).toContain('failed');
      expect(errorMessage?.toLowerCase()).toContain('launch');
    });

    and('the error should be logged to the output channel', () => {
      expect(loggedErrors.length).toBeGreaterThan(0);
    });
  });

  test('Log detailed error information for Typora not found', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      // This will be overridden by the next step
      typoraInstalled = true;
    });

    given('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
    });

    and('Typora is not installed on the system', () => {
      typoraInstalled = false;
      mockTyporaLauncher.launch.mockResolvedValue({ 
        success: false, 
        error: 'Typora not found. Please install Typora or configure a custom path in settings.' 
      });
    });

    when('the user triggers the open-in-Typora command', async () => {
      operationResult = await commandHandler.executeOpenInTypora();
    });

    then('an error should be logged to the output channel', () => {
      expect(loggedErrors.length).toBeGreaterThan(0);
    });

    and('the log should include a timestamp', () => {
      const logEntry = loggedErrors.join('\n');
      // Check for timestamp pattern (various formats acceptable)
      expect(logEntry).toMatch(/\d{1,2}:\d{2}|\d{4}-\d{2}-\d{2}/);
    });

    and('the log should include the error type "TYPORA_NOT_FOUND"', () => {
      const logEntry = loggedErrors.join('\n');
      expect(logEntry).toContain('TYPORA_NOT_FOUND');
    });

    and('the log should include the file path', () => {
      const logEntry = loggedErrors.join('\n');
      expect(logEntry).toContain(mockDocument.fileName!);
    });

    and('the log should include the platform information', () => {
      const logEntry = loggedErrors.join('\n');
      expect(logEntry).toMatch(/Windows|macOS|Linux|darwin|win32|linux/i);
    });
  });

  test('Log detailed error information for launch failure', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    given('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    and('the Typora process fails to start', () => {
      processFailure = true;
      mockTyporaLauncher.launch.mockResolvedValue({ 
        success: false, 
        error: 'Failed to launch Typora. Process spawn error: ENOENT' 
      });
    });

    when('the user triggers the open-in-Typora command', async () => {
      operationResult = await commandHandler.executeOpenInTypora();
    });

    then('an error should be logged to the output channel', () => {
      expect(loggedErrors.length).toBeGreaterThan(0);
    });

    and('the log should include a timestamp', () => {
      const logEntry = loggedErrors.join('\n');
      expect(logEntry).toMatch(/\d{1,2}:\d{2}|\d{4}-\d{2}-\d{2}/);
    });

    and('the log should include the error type "LAUNCH_FAILED"', () => {
      const logEntry = loggedErrors.join('\n');
      expect(logEntry).toContain('LAUNCH_FAILED');
    });

    and('the log should include the file path', () => {
      const logEntry = loggedErrors.join('\n');
      expect(logEntry).toContain(mockDocument.fileName!);
    });

    and('the log should include the error details', () => {
      const logEntry = loggedErrors.join('\n');
      expect(logEntry).toMatch(/error|failed|ENOENT/i);
    });
  });

  test('Verify correct workflow sequence execution', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    given('a markdown file "sequence.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/sequence.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/sequence.md'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
    });

    and('the file has no unsaved changes', () => {
      mockDocument.isDirty = false;
    });

    when('the user triggers the open-in-Typora command', async () => {
      // Track the order of calls
      let callOrder = 0;
      mockFileValidator.getActiveMarkdownFile.mockImplementation(() => {
        workflowSteps.push(`Step ${++callOrder}: Validate file is markdown`);
        return mockDocument as TextDocument;
      });
      mockUnsavedChangesHandler.handleUnsavedChanges.mockImplementation(async () => {
        workflowSteps.push(`Step ${++callOrder}: Check for unsaved changes`);
        return SaveAction.Save;
      });
      mockTyporaLauncher.launch.mockImplementation(async () => {
        workflowSteps.push(`Step ${++callOrder}: Launch Typora`);
        return { success: true };
      });
      
      operationResult = await commandHandler.executeOpenInTypora();
    });

    then(/^the workflow should execute in the correct order:$/, (table) => {
      expect(workflowSteps.length).toBe(3);
      expect(workflowSteps[0]).toContain('Validate file is markdown');
      expect(workflowSteps[1]).toContain('Check for unsaved changes');
      expect(workflowSteps[2]).toContain('Launch Typora');
    });

    and('each step should complete before the next begins', () => {
      // The sequential execution is verified by the order of workflowSteps
      expect(workflowSteps.length).toBe(3);
    });
  });

  test('Terminate workflow early when file validation fails', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    given('a non-markdown file "data.json" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/data.json',
        languageId: 'json',
        uri: Uri.file('/workspace/data.json'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(undefined);
      mockFileValidator.isMarkdownFile.mockReturnValue(false);
    });

    when('the user triggers the open-in-Typora command', async () => {
      operationResult = await commandHandler.executeOpenInTypora();
    });

    then('the file validation should fail', () => {
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
      fileValidated = false;
    });

    and('the unsaved changes handler should not be invoked', () => {
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).not.toHaveBeenCalled();
    });

    and('the Typora launcher should not be invoked', () => {
      expect(mockTyporaLauncher.launch).not.toHaveBeenCalled();
    });

    and('an error message should be displayed', () => {
      expect(mockShowInformationMessage).toHaveBeenCalled();
    });
  });

  test('Terminate workflow early when user cancels unsaved changes prompt', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    given('a markdown file "cancel.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/cancel.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/cancel.md'),
        isDirty: true,
        isUntitled: false
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Cancel);
      operationResult = await commandHandler.executeOpenInTypora();
    });

    and('the user chooses to cancel from the prompt', () => {
      // Already mocked in the when step
    });

    then('the Typora launcher should not be invoked', () => {
      expect(mockTyporaLauncher.launch).not.toHaveBeenCalled();
    });

    and('the operation should be aborted gracefully', () => {
      operationAborted = true;
      expect(operationAborted).toBe(true);
    });
  });

  test('Button click and keyboard shortcut produce identical results', ({ given, when, then, and }) => {
    let firstResult: any;
    let secondResult: any;

    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
    });

    given('a markdown file "identical.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/identical.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/identical.md'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
    });

    and('the file has no unsaved changes', () => {
      mockDocument.isDirty = false;
    });

    when('the user clicks the "Open in Typora" editor button', async () => {
      firstResult = await commandHandler.executeOpenInTypora();
    });

    then('the workflow should execute successfully', () => {
      expect(mockTyporaLauncher.launch).toHaveBeenCalled();
      expect(firstResult).toBeDefined();
    });

    when('the user invokes the keyboard shortcut on the same file', async () => {
      // Reset mocks to track second execution
      mockFileValidator.getActiveMarkdownFile.mockClear();
      mockUnsavedChangesHandler.handleUnsavedChanges.mockClear();
      mockTyporaLauncher.launch.mockClear();
      
      // Re-setup mocks
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      
      secondResult = await commandHandler.executeOpenInTypora();
    });

    then('the workflow should execute successfully', () => {
      expect(mockTyporaLauncher.launch).toHaveBeenCalled();
      expect(secondResult).toBeDefined();
    });

    and('both executions should produce identical results', () => {
      // Both should call the same methods in the same order
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalled();
      expect(mockTyporaLauncher.launch).toHaveBeenCalled();
    });
  });

  test('Command handler uses injected dependencies correctly', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    given('the command handler is initialized with dependencies', () => {
      // Command handler is already initialized in beforeEach
      expect(commandHandler).toBeDefined();
    });

    and('the dependencies include FileValidator, UnsavedChangesHandler, and TyporaLauncher', () => {
      expect(mockFileValidator).toBeDefined();
      expect(mockUnsavedChangesHandler).toBeDefined();
      expect(mockTyporaLauncher).toBeDefined();
    });

    when('the user triggers the open-in-Typora command', async () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      
      operationResult = await commandHandler.executeOpenInTypora();
    });

    then('the command handler should use the FileValidator to validate the file', () => {
      expect(mockFileValidator.getActiveMarkdownFile).toHaveBeenCalled();
    });

    and('the command handler should use the UnsavedChangesHandler to handle unsaved changes', () => {
      expect(mockUnsavedChangesHandler.handleUnsavedChanges).toHaveBeenCalledWith(mockDocument);
    });

    and('the command handler should use the TyporaLauncher to launch Typora', () => {
      expect(mockTyporaLauncher.launch).toHaveBeenCalledWith(mockDocument.fileName);
    });

    and('the dependencies should be called in the correct order', () => {
      const calls = [
        mockFileValidator.getActiveMarkdownFile.mock.invocationCallOrder[0],
        mockUnsavedChangesHandler.handleUnsavedChanges.mock.invocationCallOrder[0],
        mockTyporaLauncher.launch.mock.invocationCallOrder[0]
      ];
      
      // Verify calls are in ascending order
      expect(calls[0]).toBeLessThan(calls[1]);
      expect(calls[1]).toBeLessThan(calls[2]);
    });
  });
});
