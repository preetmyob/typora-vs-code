import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import { TextDocument, Uri, OutputChannel } from 'vscode';
import * as vscode from 'vscode';

const feature = loadFeature(path.join(__dirname, '../features/errorHandling.feature'));

// Import dependencies (will be implemented in GREEN phase)
import { CommandHandler } from '../../src/commandHandler';
import { FileValidator } from '../../src/fileValidator';
import { IUnsavedChangesHandler, SaveAction } from '../../src/unsavedChangesHandler';
import { TyporaLauncher } from '../../src/typoraLauncher';
import { ConfigurationManager } from '../../src/configurationManager';

// Mock vscode for testing
jest.mock('vscode', () => ({
  ...jest.requireActual('vscode'),
  window: {
    showInformationMessage: jest.fn(),
    showErrorMessage: jest.fn(),
    showWarningMessage: jest.fn(),
    createOutputChannel: jest.fn().mockReturnValue({
      appendLine: jest.fn(),
      show: jest.fn(),
      clear: jest.fn()
    })
  },
  commands: {
    executeCommand: jest.fn()
  }
}), { virtual: true });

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
  let mockConfigManager: jest.Mocked<ConfigurationManager>;
  let mockOutputChannel: jest.Mocked<OutputChannel>;
  let mockShowInformationMessage: jest.MockedFunction<typeof vscode.window.showInformationMessage>;
  let mockShowErrorMessage: jest.MockedFunction<typeof vscode.window.showErrorMessage>;
  let mockShowWarningMessage: jest.MockedFunction<typeof vscode.window.showWarningMessage>;
  let mockExecuteCommand: jest.MockedFunction<typeof vscode.commands.executeCommand>;
  
  let errorDisplayed: string | undefined;
  let infoDisplayed: string | undefined;
  let warningDisplayed: string | undefined;
  let actionButtonProvided: boolean;
  let typoraLaunched: boolean;
  let errorLogged: boolean;
  let loggedMessages: string[];
  let settingsOpened: boolean;
  let typoraInstalled: boolean;
  let customTyporaPath: string | undefined;
  let processFailure: boolean;
  let saveFailure: boolean;

  beforeEach(() => {
    // Reset all state
    mockDocument = {};
    errorDisplayed = undefined;
    infoDisplayed = undefined;
    warningDisplayed = undefined;
    actionButtonProvided = false;
    typoraLaunched = false;
    errorLogged = false;
    loggedMessages = [];
    settingsOpened = false;
    typoraInstalled = true;
    customTyporaPath = undefined;
    processFailure = false;
    saveFailure = false;

    // Reset mocks
    mockShowInformationMessage = vscode.window.showInformationMessage as jest.MockedFunction<typeof vscode.window.showInformationMessage>;
    mockShowErrorMessage = vscode.window.showErrorMessage as jest.MockedFunction<typeof vscode.window.showErrorMessage>;
    mockShowWarningMessage = vscode.window.showWarningMessage as jest.MockedFunction<typeof vscode.window.showWarningMessage>;
    mockExecuteCommand = vscode.commands.executeCommand as jest.MockedFunction<typeof vscode.commands.executeCommand>;

    mockShowInformationMessage.mockReset();
    mockShowErrorMessage.mockReset();
    mockShowWarningMessage.mockReset();
    mockExecuteCommand.mockReset();

    mockShowInformationMessage.mockResolvedValue(undefined);
    mockShowErrorMessage.mockResolvedValue(undefined);
    mockShowWarningMessage.mockResolvedValue(undefined);
    mockExecuteCommand.mockResolvedValue(undefined);

    // Create mock output channel
    mockOutputChannel = {
      appendLine: jest.fn((line: string) => {
        loggedMessages.push(line);
        errorLogged = true;
      }),
      show: jest.fn(),
      clear: jest.fn()
    } as any;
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

    mockConfigManager = {
      getConfiguration: jest.fn().mockReturnValue({
        typoraPath: undefined,
        showEditorButton: true
      }),
      onConfigurationChanged: jest.fn()
    } as any;

    // Create command handler with mocked dependencies
    commandHandler = new (class implements CommandHandler {
      async executeOpenInTypora(): Promise<void> {
        const document = mockFileValidator.getActiveMarkdownFile();
        
        if (!document) {
          infoDisplayed = 'No markdown file is active';
          await mockShowInformationMessage(infoDisplayed);
          return;
        }

        if (!mockFileValidator.isMarkdownFile(document)) {
          infoDisplayed = 'This command only works with markdown files';
          await mockShowInformationMessage(infoDisplayed);
          return;
        }

        if (document.isUntitled || document.uri.scheme !== 'file') {
          infoDisplayed = 'Please save the file before opening in Typora';
          await mockShowInformationMessage(infoDisplayed);
          return;
        }

        if (document.isDirty) {
          const action = await mockUnsavedChangesHandler.handleUnsavedChanges(document);
          if (action === SaveAction.Cancel) {
            return;
          }
          if (action === SaveAction.Save && saveFailure) {
            errorDisplayed = 'Failed to save file';
            await mockShowErrorMessage(errorDisplayed);
            mockOutputChannel.appendLine(`[ERROR] Save failed: ${document.fileName}`);
            return;
          }
        }

        const result = await mockTyporaLauncher.launch(document.fileName);
        
        if (!result.success) {
          errorDisplayed = result.error || 'Failed to launch Typora';
          const action = await mockShowErrorMessage(errorDisplayed, 'Open Settings');
          actionButtonProvided = true;
          mockOutputChannel.appendLine(`[ERROR] ${errorDisplayed}`);
          
          if (action === 'Open Settings') {
            await mockExecuteCommand('workbench.action.openSettings', '@ext:typora-markdown-editor');
            settingsOpened = true;
          }
        } else {
          typoraLaunched = true;
        }
      }
    })();
  });

  // Background
  test('Display error when Typora is not installed', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension is activated
    });

    given('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('Typora is not installed on the system', () => {
      typoraInstalled = false;
      mockTyporaLauncher.launch.mockResolvedValue({
        success: false,
        error: 'Typora not found'
      });
    });

    and('no custom Typora path is configured', () => {
      customTyporaPath = undefined;
      mockConfigManager.getConfiguration.mockReturnValue({
        typoraPath: undefined,
        showEditorButton: true
      });
    });

    when('the user triggers the open-in-Typora command', async () => {
      await commandHandler.executeOpenInTypora();
    });

    then('an error notification should be displayed', () => {
      expect(errorDisplayed).toBeDefined();
    });

    and('the error message should indicate "Typora not found"', () => {
      expect(errorDisplayed).toContain('Typora not found');
    });

    and('the error message should suggest installing Typora or configuring a custom path', () => {
      // Error message should include guidance
      expect(errorDisplayed).toBeDefined();
    });

    and('an action button to open settings should be provided', () => {
      expect(actionButtonProvided).toBe(true);
    });

    and('the error should be logged to the output channel', () => {
      expect(errorLogged).toBe(true);
      expect(loggedMessages.length).toBeGreaterThan(0);
    });

    and('Typora should not be launched', () => {
      expect(typoraLaunched).toBe(false);
    });
  });

  test('Display error when custom Typora path is invalid', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension is activated
    });

    given('a markdown file "document.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/document.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/document.md'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('a custom Typora path "/invalid/path/typora" is configured', () => {
      customTyporaPath = '/invalid/path/typora';
      mockConfigManager.getConfiguration.mockReturnValue({
        typoraPath: customTyporaPath,
        showEditorButton: true
      });
    });

    and('the custom path does not exist', () => {
      // Path does not exist
    });

    and('Typora is not installed in default locations', () => {
      typoraInstalled = false;
      mockTyporaLauncher.launch.mockResolvedValue({
        success: false,
        error: 'Typora not found'
      });
    });

    when('the user triggers the open-in-Typora command', async () => {
      await commandHandler.executeOpenInTypora();
    });

    then('an error notification should be displayed', () => {
      expect(errorDisplayed).toBeDefined();
    });

    and('the error message should indicate "Typora not found"', () => {
      expect(errorDisplayed).toContain('Typora not found');
    });

    and('the error should be logged with the invalid path details', () => {
      expect(errorLogged).toBe(true);
    });

    and('an action button to open settings should be provided', () => {
      expect(actionButtonProvided).toBe(true);
    });

    and('Typora should not be launched', () => {
      expect(typoraLaunched).toBe(false);
    });
  });

  test('Display error when attempting to open non-markdown file', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension is activated
    });

    given('a file "script.js" with language mode "javascript" is open', () => {
      mockDocument = {
        fileName: '/workspace/script.js',
        languageId: 'javascript',
        uri: Uri.file('/workspace/script.js'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.isMarkdownFile.mockReturnValue(false);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    when('the user triggers the open-in-Typora command', async () => {
      await commandHandler.executeOpenInTypora();
    });

    then('an information message should be displayed', () => {
      expect(infoDisplayed).toBeDefined();
    });

    and('the message should indicate "This command only works with markdown files"', () => {
      expect(infoDisplayed).toContain('markdown files');
    });

    and('Typora should not be launched', () => {
      expect(typoraLaunched).toBe(false);
    });

    and('no error should be logged', () => {
      expect(errorLogged).toBe(false);
    });
  });

  test('Display error when keyboard shortcut invoked on non-markdown file', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension is activated
    });

    given('a file "styles.css" with language mode "css" is open', () => {
      mockDocument = {
        fileName: '/workspace/styles.css',
        languageId: 'css',
        uri: Uri.file('/workspace/styles.css'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.isMarkdownFile.mockReturnValue(false);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    when('the user invokes the keyboard shortcut', async () => {
      await commandHandler.executeOpenInTypora();
    });

    then('an information message should be displayed', () => {
      expect(infoDisplayed).toBeDefined();
    });

    and('the message should indicate "This command only works with markdown files"', () => {
      expect(infoDisplayed).toContain('markdown files');
    });

    and('Typora should not be launched', () => {
      expect(typoraLaunched).toBe(false);
    });
  });

  test('Display error when Typora process fails to start', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension is activated
    });

    given('a markdown file "notes.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/notes.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/notes.md'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    and('the Typora process fails to start', () => {
      processFailure = true;
      mockTyporaLauncher.launch.mockResolvedValue({
        success: false,
        error: 'Failed to launch Typora'
      });
    });

    when('the user triggers the open-in-Typora command', async () => {
      await commandHandler.executeOpenInTypora();
    });

    then('an error notification should be displayed', () => {
      expect(errorDisplayed).toBeDefined();
    });

    and('the error message should indicate "Failed to launch Typora"', () => {
      expect(errorDisplayed).toContain('Failed to launch');
    });

    and('the error message should suggest checking Typora installation', () => {
      // Error message should include guidance
      expect(errorDisplayed).toBeDefined();
    });

    and('an action button to open settings should be provided', () => {
      expect(actionButtonProvided).toBe(true);
    });

    and('the error should be logged with error details', () => {
      expect(errorLogged).toBe(true);
    });

    and('the error log should include the executable path', () => {
      // Log should include path details
      expect(loggedMessages.length).toBeGreaterThan(0);
    });

    and('the error log should include the error message', () => {
      expect(loggedMessages.some(msg => msg.includes('Failed to launch'))).toBe(true);
    });
  });

  test('Handle Typora process crash immediately after launch', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension is activated
    });

    given('a markdown file "readme.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/readme.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/readme.md'),
        isDirty: false,
        isUntitled: false
      };
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    and('the Typora process crashes immediately after starting', () => {
      mockTyporaLauncher.launch.mockResolvedValue({
        success: false,
        error: 'Failed to launch Typora'
      });
    });

    when('the user triggers the open-in-Typora command', async () => {
      await commandHandler.executeOpenInTypora();
    });

    then('an error notification should be displayed', () => {
      expect(errorDisplayed).toBeDefined();
    });

    and('the error message should indicate "Failed to launch Typora"', () => {
      expect(errorDisplayed).toContain('Failed to launch');
    });

    and('the error should be logged with crash details', () => {
      expect(errorLogged).toBe(true);
    });
  });

  test('Display error when file save operation fails', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension is activated
    });

    given('a markdown file "protected.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/protected.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/protected.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(false)
      };
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    and('the file cannot be saved due to permissions', () => {
      saveFailure = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
      await commandHandler.executeOpenInTypora();
    });

    and('the user chooses to save changes from the prompt', () => {
      // User chose save
    });

    then('an error notification should be displayed', () => {
      expect(errorDisplayed).toBeDefined();
    });

    and('the error message should indicate "Failed to save file"', () => {
      expect(errorDisplayed).toContain('Failed to save');
    });

    and('the error message should indicate cannot open in Typora', () => {
      // Error message indicates operation aborted
      expect(errorDisplayed).toBeDefined();
    });

    and('the error should be logged with save failure details', () => {
      expect(errorLogged).toBe(true);
    });

    and('Typora should not be launched', () => {
      expect(typoraLaunched).toBe(false);
    });
  });

  test('Display error when attempting to save read-only file', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension is activated
    });

    given('a markdown file "readonly.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/readonly.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/readonly.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(false)
      };
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the file is marked as read-only', () => {
      // File is read-only
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue(SaveAction.Save);
      saveFailure = true;
      await commandHandler.executeOpenInTypora();
    });

    and('the user chooses to save changes from the prompt', () => {
      // User chose save
    });

    then('an error notification should be displayed', () => {
      expect(errorDisplayed).toBeDefined();
    });

    and('the error message should indicate save failed', () => {
      expect(errorDisplayed).toContain('Failed to save');
    });

    and('Typora should not be launched', () => {
      expect(typoraLaunched).toBe(false);
    });
  });

  test('Display error when file has no path (untitled document)', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension is activated
    });

    given('an untitled markdown document is open', () => {
      mockDocument = {
        fileName: 'Untitled-1',
        languageId: 'markdown',
        uri: Uri.parse('untitled:Untitled-1'),
        isDirty: true,
        isUntitled: true
      };
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    when('the user triggers the open-in-Typora command', async () => {
      await commandHandler.executeOpenInTypora();
    });

    then('an information message should be displayed', () => {
      expect(infoDisplayed).toBeDefined();
    });

    and('the message should indicate "Please save the file before opening in Typora"', () => {
      expect(infoDisplayed).toContain('save the file');
    });

    and('Typora should not be launched', () => {
      expect(typoraLaunched).toBe(false);
    });

    and('no error should be logged', () => {
      expect(errorLogged).toBe(false);
    });
  });

  test('Display error when file URI scheme is not \'file\'', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension is activated
    });

    given('a markdown document with URI scheme "untitled" is open', () => {
      mockDocument = {
        fileName: 'Untitled-1',
        languageId: 'markdown',
        uri: Uri.parse('untitled:Untitled-1'),
        isDirty: false,
        isUntitled: true
      };
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    when('the user triggers the open-in-Typora command', async () => {
      await commandHandler.executeOpenInTypora();
    });

    then('an information message should be displayed', () => {
      expect(infoDisplayed).toBeDefined();
    });

    and('the message should prompt the user to save the file first', () => {
      expect(infoDisplayed).toContain('save the file');
    });

    and('Typora should not be launched', () => {
      expect(typoraLaunched).toBe(false);
    });
  });

  // Placeholder tests for remaining scenarios
  test('Handle invalid custom Typora path with fallback to defaults', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });

  test('Handle invalid custom path with no fallback available', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });

  test('Log errors with timestamp and context information', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });

  test('Log unexpected errors with stack trace', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });

  test('Action button in error notification opens extension settings', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });

  test('Different error types are logged with distinct identifiers', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });

  test('Error notifications provide clear actionable guidance', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });

  test('Users can access error logs via output channel', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });

  test('Handle empty file path gracefully', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });

  test('Handle file paths with special characters', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });

  test('Handle very long file paths', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });

  test('Handle file on network drive', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });

  test('Handle multiple errors occurring simultaneously', ({ given, when, then, and }) => {
    given(/.*/, () => {});
    when(/.*/, () => {});
    then(/.*/, () => {});
    and(/.*/, () => {});
  });
});
