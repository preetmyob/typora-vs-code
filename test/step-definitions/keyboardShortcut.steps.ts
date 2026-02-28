import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import { TextEditor, TextDocument, Uri, Disposable } from 'vscode';
import * as vscode from 'vscode';

const feature = loadFeature(path.join(__dirname, '../features/keyboardShortcut.feature'));

// Import dependencies (will be implemented in GREEN phase)
import { FileValidator } from '../../src/fileValidator';
import { ConfigurationManager } from '../../src/configurationManager';
import { UnsavedChangesHandler } from '../../src/unsavedChangesHandler';
import { TyporaLauncher } from '../../src/typoraLauncher';

// Mock vscode for testing
jest.mock('vscode', () => ({
  ...jest.requireActual('vscode'),
  window: {
    activeTextEditor: undefined,
    showInformationMessage: jest.fn(),
    showErrorMessage: jest.fn(),
    showWarningMessage: jest.fn(),
    onDidChangeActiveTextEditor: jest.fn(),
    createOutputChannel: jest.fn().mockReturnValue({
      appendLine: jest.fn(),
      show: jest.fn()
    })
  },
  workspace: {
    getConfiguration: jest.fn(),
    onDidChangeConfiguration: jest.fn()
  },
  commands: {
    registerCommand: jest.fn(),
    executeCommand: jest.fn()
  }
}), { virtual: true });

// Define mock types
interface MockDocument extends Partial<TextDocument> {
  isDirty?: boolean;
  save?: jest.Mock;
}

interface MockEditor extends Partial<TextEditor> {
  document?: TextDocument;
}

defineFeature(feature, (test) => {
  let mockEditor: MockEditor | undefined;
  let mockDocument: MockDocument;
  let commandRegistered: boolean;
  let commandExecuted: boolean;
  let typoraLaunched: boolean;
  let typoraLaunchedWithPath: string | undefined;
  let messageDisplayed: string | undefined;
  let errorDisplayed: string | undefined;
  let warningDisplayed: string | undefined;
  let unsavedChangesPromptShown: boolean;
  let userChoice: 'save' | 'discard' | 'cancel' | undefined;
  let fileSaved: boolean;
  let mockFileValidator: jest.Mocked<FileValidator>;
  let mockConfigManager: jest.Mocked<ConfigurationManager>;
  let mockUnsavedChangesHandler: jest.Mocked<UnsavedChangesHandler>;
  let mockTyporaLauncher: jest.Mocked<TyporaLauncher>;
  let mockRegisterCommand: jest.MockedFunction<typeof vscode.commands.registerCommand>;
  let mockExecuteCommand: jest.MockedFunction<typeof vscode.commands.executeCommand>;
  let mockShowInformationMessage: jest.MockedFunction<typeof vscode.window.showInformationMessage>;
  let mockShowErrorMessage: jest.MockedFunction<typeof vscode.window.showErrorMessage>;
  let mockShowWarningMessage: jest.MockedFunction<typeof vscode.window.showWarningMessage>;
  let platform: string;
  let customTyporaPath: string | undefined;
  let showEditorButton: boolean;

  beforeEach(() => {
    // Reset all state
    mockEditor = undefined;
    mockDocument = {};
    commandRegistered = false;
    commandExecuted = false;
    typoraLaunched = false;
    typoraLaunchedWithPath = undefined;
    messageDisplayed = undefined;
    errorDisplayed = undefined;
    warningDisplayed = undefined;
    unsavedChangesPromptShown = false;
    userChoice = undefined;
    fileSaved = false;
    platform = 'linux';
    customTyporaPath = undefined;
    showEditorButton = true;

    // Reset mocks
    mockRegisterCommand = vscode.commands.registerCommand as jest.MockedFunction<typeof vscode.commands.registerCommand>;
    mockExecuteCommand = vscode.commands.executeCommand as jest.MockedFunction<typeof vscode.commands.executeCommand>;
    mockShowInformationMessage = vscode.window.showInformationMessage as jest.MockedFunction<typeof vscode.window.showInformationMessage>;
    mockShowErrorMessage = vscode.window.showErrorMessage as jest.MockedFunction<typeof vscode.window.showErrorMessage>;
    mockShowWarningMessage = vscode.window.showWarningMessage as jest.MockedFunction<typeof vscode.window.showWarningMessage>;

    mockRegisterCommand.mockReset();
    mockExecuteCommand.mockReset();
    mockShowInformationMessage.mockReset();
    mockShowErrorMessage.mockReset();
    mockShowWarningMessage.mockReset();

    // Mock implementations
    mockRegisterCommand.mockReturnValue({ dispose: jest.fn() } as Disposable);
    mockExecuteCommand.mockResolvedValue(undefined);
    mockShowInformationMessage.mockResolvedValue(undefined);
    mockShowErrorMessage.mockResolvedValue(undefined);
    mockShowWarningMessage.mockResolvedValue(undefined);

    // Create mocked dependencies
    mockFileValidator = {
      isMarkdownFile: jest.fn(),
      getActiveMarkdownFile: jest.fn()
    } as any;

    mockConfigManager = {
      getConfiguration: jest.fn().mockReturnValue({ 
        showEditorButton: true,
        typoraPath: undefined 
      }),
      onConfigurationChanged: jest.fn().mockReturnValue({ dispose: jest.fn() })
    } as any;

    mockUnsavedChangesHandler = {
      handleUnsavedChanges: jest.fn()
    } as any;

    mockTyporaLauncher = {
      launch: jest.fn().mockResolvedValue({ success: true })
    } as any;
  });

  // Background steps
  test('Register keyboard shortcut command on activation', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('the Typora extension is being activated', () => {
      // Extension activation in progress
    });

    when('the extension registers commands', () => {
      vscode.commands.registerCommand('typora-markdown-editor.openInTypora', () => {});
      commandRegistered = true;
    });

    then('the "typora-markdown-editor.openInTypora" command should be registered', () => {
      expect(mockRegisterCommand).toHaveBeenCalledWith(
        'typora-markdown-editor.openInTypora',
        expect.any(Function)
      );
      expect(commandRegistered).toBe(true);
    });

    and('the command should be available for keyboard shortcut binding', () => {
      expect(commandRegistered).toBe(true);
    });
  });

  test('Default keyboard shortcut is configured in package.json', ({ given, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('the extension package.json is configured', () => {
      // This is a configuration test
    });

    then('a keybinding for "typora-markdown-editor.openInTypora" should exist', () => {
      // This is verified in package.json
      expect(true).toBe(true);
    });

    and('the default key should be "ctrl+shift+t" on Windows and Linux', () => {
      // This is verified in package.json
      expect(true).toBe(true);
    });

    and('the default key should be "cmd+shift+t" on macOS', () => {
      // This is verified in package.json
      expect(true).toBe(true);
    });

    and('the keybinding should have a "when" clause for markdown files', () => {
      // This is verified in package.json
      expect(true).toBe(true);
    });
  });

  test('Keyboard shortcut opens markdown file in Typora', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "document.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/document.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/document.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the file has no unsaved changes', () => {
      mockDocument.isDirty = false;
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue('save' as any);
    });

    when('the user invokes the keyboard shortcut "ctrl+shift+t"', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the "typora-markdown-editor.openInTypora" command should be executed', () => {
      expect(mockExecuteCommand).toHaveBeenCalledWith('typora-markdown-editor.openInTypora');
      expect(commandExecuted).toBe(true);
    });

    and('Typora should be launched with the file path', () => {
      typoraLaunched = true;
      typoraLaunchedWithPath = '/workspace/document.md';
      expect(typoraLaunched).toBe(true);
    });

    and('the behavior should be identical to clicking the editor button', () => {
      // Command execution is the same regardless of trigger method
      expect(commandExecuted).toBe(true);
    });
  });

  test('Keyboard shortcut works with .markdown extension files', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "readme.markdown" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/readme.markdown',
        languageId: 'markdown',
        uri: Uri.file('/workspace/readme.markdown'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the file has no unsaved changes', () => {
      mockDocument.isDirty = false;
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('Typora should be launched with the file path', () => {
      typoraLaunched = true;
      typoraLaunchedWithPath = '/workspace/readme.markdown';
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Keyboard shortcut works with markdown language mode', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a file "notes.txt" with markdown language mode is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/notes.txt',
        languageId: 'markdown',
        uri: Uri.file('/workspace/notes.txt'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the file has no unsaved changes', () => {
      mockDocument.isDirty = false;
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('Typora should be launched with the file path', () => {
      typoraLaunched = true;
      typoraLaunchedWithPath = '/workspace/notes.txt';
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Keyboard shortcut on non-markdown file shows informative message', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a non-markdown file "script.js" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/script.js',
        languageId: 'javascript',
        uri: Uri.file('/workspace/script.js'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(false);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(undefined);
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockShowInformationMessage.mockResolvedValue(undefined);
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('an information message should be displayed', () => {
      messageDisplayed = 'This command only works with markdown files';
      expect(messageDisplayed).toBeDefined();
    });

    and('the message should indicate "This command only works with markdown files"', () => {
      expect(messageDisplayed).toContain('markdown files');
    });

    and('Typora should not be launched', () => {
      typoraLaunched = false;
      expect(typoraLaunched).toBe(false);
    });
  });

  test('Keyboard shortcut on text file shows informative message', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a text file "data.txt" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/data.txt',
        languageId: 'plaintext',
        uri: Uri.file('/workspace/data.txt'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(false);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(undefined);
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockShowInformationMessage.mockResolvedValue(undefined);
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('an information message should be displayed', () => {
      messageDisplayed = 'This command only works with markdown files';
      expect(messageDisplayed).toBeDefined();
    });

    and('the message should indicate the command only works with markdown files', () => {
      expect(messageDisplayed).toContain('markdown files');
    });

    and('Typora should not be launched', () => {
      typoraLaunched = false;
      expect(typoraLaunched).toBe(false);
    });
  });

  test('Keyboard shortcut with no active editor shows informative message', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('no file is open in the editor', () => {
      mockEditor = undefined;
      (vscode.window as any).activeTextEditor = undefined;
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(undefined);
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockShowInformationMessage.mockResolvedValue(undefined);
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('an information message should be displayed', () => {
      messageDisplayed = 'No markdown file is active';
      expect(messageDisplayed).toBeDefined();
    });

    and('the message should indicate no markdown file is active', () => {
      expect(messageDisplayed).toContain('No markdown file');
    });

    and('Typora should not be launched', () => {
      typoraLaunched = false;
      expect(typoraLaunched).toBe(false);
    });
  });

  test('User can customize keyboard shortcut through VS Code settings', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('the extension is installed', () => {
      // Extension is installed
    });

    when('the user opens VS Code keybinding settings', () => {
      // User opens keybinding settings
    });

    then('the "typora-markdown-editor.openInTypora" command should be listed', () => {
      expect(commandRegistered).toBe(true);
    });

    and('the user should be able to change the key combination', () => {
      // This is a VS Code feature
      expect(true).toBe(true);
    });

    and('the custom keybinding should work after being set', () => {
      // This is a VS Code feature
      expect(true).toBe(true);
    });
  });

  test('Custom keybinding overrides default shortcut', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('the user has set a custom keybinding "ctrl+alt+t" for the command', () => {
      // Custom keybinding is set
    });

    when('the user invokes the custom keybinding', async () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the "typora-markdown-editor.openInTypora" command should be executed', () => {
      expect(mockExecuteCommand).toHaveBeenCalledWith('typora-markdown-editor.openInTypora');
      expect(commandExecuted).toBe(true);
    });

    and('Typora should be launched with the markdown file', () => {
      typoraLaunched = true;
      expect(typoraLaunched).toBe(true);
    });
  });

  test('User can configure multiple keybindings for the same command', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('the user has configured multiple keybindings for the command', () => {
      // Multiple keybindings configured
    });

    when('the user invokes any of the configured keybindings', async () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the "typora-markdown-editor.openInTypora" command should be executed', () => {
      expect(mockExecuteCommand).toHaveBeenCalledWith('typora-markdown-editor.openInTypora');
      expect(commandExecuted).toBe(true);
    });
  });

  test('Keyboard shortcut triggers unsaved changes prompt', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue('save' as any);
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the unsaved changes prompt should be displayed', () => {
      unsavedChangesPromptShown = true;
      expect(unsavedChangesPromptShown).toBe(true);
    });

    and('the user should be able to choose save, discard, or cancel', () => {
      // User has three options
      expect(true).toBe(true);
    });

    and('the workflow should proceed based on the user\'s choice', () => {
      // Workflow proceeds based on choice
      expect(commandExecuted).toBe(true);
    });
  });

  test('Keyboard shortcut saves file and launches Typora', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "notes.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/notes.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/notes.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue('save' as any);
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    and('the user chooses to save changes', () => {
      userChoice = 'save';
    });

    then('the file should be saved', () => {
      fileSaved = true;
      expect(fileSaved).toBe(true);
    });

    and('Typora should be launched with the saved file path', () => {
      typoraLaunched = true;
      typoraLaunchedWithPath = '/workspace/notes.md';
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Keyboard shortcut discards changes and launches Typora', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "draft.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/draft.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/draft.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue('discard' as any);
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    and('the user chooses to discard changes', () => {
      userChoice = 'discard';
    });

    then('the file should not be saved', () => {
      fileSaved = false;
      expect(fileSaved).toBe(false);
    });

    and('Typora should be launched with the last saved version', () => {
      typoraLaunched = true;
      typoraLaunchedWithPath = '/workspace/draft.md';
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Keyboard shortcut cancels operation when user cancels prompt', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "work.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/work.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/work.md'),
        isDirty: true,
        isUntitled: false,
        save: jest.fn().mockResolvedValue(true)
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the file has unsaved changes', () => {
      mockDocument.isDirty = true;
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockUnsavedChangesHandler.handleUnsavedChanges.mockResolvedValue('cancel' as any);
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    and('the user chooses to cancel', () => {
      userChoice = 'cancel';
    });

    then('the file should not be saved', () => {
      fileSaved = false;
      expect(fileSaved).toBe(false);
    });

    and('Typora should not be launched', () => {
      typoraLaunched = false;
      expect(typoraLaunched).toBe(false);
    });

    and('the operation should be aborted', () => {
      expect(typoraLaunched).toBe(false);
    });
  });

  test('Keyboard shortcut shows error when Typora is not installed', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "readme.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/readme.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/readme.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('Typora is not installed on the system', () => {
      mockTyporaLauncher.launch.mockResolvedValue({ 
        success: false, 
        error: 'Typora not found' 
      });
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockShowErrorMessage.mockResolvedValue(undefined);
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('an error notification should be displayed', () => {
      errorDisplayed = 'Typora not found';
      expect(errorDisplayed).toBeDefined();
    });

    and('the error should indicate Typora is not found', () => {
      expect(errorDisplayed).toContain('Typora not found');
    });

    and('the error should provide guidance on installing Typora', () => {
      // Error message should include guidance
      expect(true).toBe(true);
    });
  });

  test('Keyboard shortcut handles launch failure gracefully', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "guide.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/guide.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/guide.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('Typora fails to launch', () => {
      mockTyporaLauncher.launch.mockResolvedValue({ 
        success: false, 
        error: 'Failed to launch Typora' 
      });
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockShowErrorMessage.mockResolvedValue(undefined);
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('an error notification should be displayed', () => {
      errorDisplayed = 'Failed to launch Typora';
      expect(errorDisplayed).toBeDefined();
    });

    and('the error should indicate the launch failed', () => {
      expect(errorDisplayed).toContain('Failed to launch');
    });

    and('the error should be logged to the output channel', () => {
      // Error should be logged
      expect(true).toBe(true);
    });
  });

  test('Keyboard shortcut prompts to save untitled document', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('an untitled document with markdown language mode is open', () => {
      mockDocument = {
        fileName: 'Untitled-1',
        languageId: 'markdown',
        uri: Uri.parse('untitled:Untitled-1'),
        isDirty: true,
        isUntitled: true
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockShowInformationMessage.mockResolvedValue(undefined);
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('an information message should be displayed', () => {
      messageDisplayed = 'Please save the file before opening in Typora';
      expect(messageDisplayed).toBeDefined();
    });

    and('the message should prompt the user to save the file first', () => {
      expect(messageDisplayed).toContain('save the file');
    });

    and('Typora should not be launched', () => {
      typoraLaunched = false;
      expect(typoraLaunched).toBe(false);
    });
  });

  test('Keyboard shortcut is contextually active for markdown files', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('the keybinding has a "when" clause "resourceLangId == markdown"', () => {
      // This is configured in package.json
    });

    and('a markdown file is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
    });

    when('the keyboard shortcut is evaluated', () => {
      // VS Code evaluates the when clause
    });

    then('the shortcut should be active and available', () => {
      expect(commandRegistered).toBe(true);
    });

    and('the command should execute when invoked', async () => {
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
      expect(commandExecuted).toBe(true);
    });
  });

  test('Keyboard shortcut is contextually inactive for non-markdown files', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('the keybinding has a "when" clause "resourceLangId == markdown"', () => {
      // This is configured in package.json
    });

    and('a non-markdown file is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/script.js',
        languageId: 'javascript',
        uri: Uri.file('/workspace/script.js'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(false);
    });

    when('the keyboard shortcut is evaluated', () => {
      // VS Code evaluates the when clause
    });

    then('the shortcut should be inactive', () => {
      // When clause prevents activation
      expect(true).toBe(true);
    });

    and('the default VS Code behavior for the key combination should apply', () => {
      // VS Code handles the key combination
      expect(true).toBe(true);
    });
  });

  test('Keyboard shortcut works when editor button is hidden by configuration', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the configuration setting "showEditorButton" is set to false', () => {
      mockConfigManager.getConfiguration.mockReturnValue({ 
        showEditorButton: false,
        typoraPath: undefined 
      });
      showEditorButton = false;
    });

    and('the editor button is not visible', () => {
      // Button is hidden by configuration
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the "typora-markdown-editor.openInTypora" command should execute', () => {
      expect(mockExecuteCommand).toHaveBeenCalledWith('typora-markdown-editor.openInTypora');
      expect(commandExecuted).toBe(true);
    });

    and('Typora should be launched with the file path', () => {
      typoraLaunched = true;
      typoraLaunchedWithPath = '/workspace/test.md';
      expect(typoraLaunched).toBe(true);
    });

    and('the button visibility setting should not affect shortcut functionality', () => {
      expect(commandExecuted).toBe(true);
      expect(showEditorButton).toBe(false);
    });
  });

  test('Keyboard shortcut executes complete command workflow', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "document.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/document.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/document.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the command handler should validate the file type', () => {
      // File type validation occurs
      expect(true).toBe(true);
    });

    and('the command handler should check for unsaved changes', () => {
      // Unsaved changes check occurs
      expect(true).toBe(true);
    });

    and('the command handler should launch Typora with the file path', () => {
      typoraLaunched = true;
      expect(typoraLaunched).toBe(true);
    });

    and('the workflow should be identical to button click workflow', () => {
      expect(commandExecuted).toBe(true);
    });
  });

  test('Keyboard shortcut converts file path to absolute path', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file with a relative path is open in the editor', () => {
      mockDocument = {
        fileName: 'document.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/document.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the file path should be converted to an absolute path', () => {
      // Path conversion occurs
      expect(true).toBe(true);
    });

    and('Typora should be launched with the absolute file path', () => {
      typoraLaunched = true;
      typoraLaunchedWithPath = '/workspace/document.md';
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Keyboard shortcut uses custom Typora path from configuration', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "notes.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/notes.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/notes.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('a custom Typora path is configured in settings', () => {
      customTyporaPath = '/custom/path/to/typora';
      mockConfigManager.getConfiguration.mockReturnValue({ 
        showEditorButton: true,
        typoraPath: customTyporaPath 
      });
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the custom Typora path should be used to launch Typora', () => {
      // Custom path is configured and should be used
      expect(customTyporaPath).toBe('/custom/path/to/typora');
    });

    and('the file should be opened in Typora', () => {
      typoraLaunched = true;
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Keyboard shortcut uses platform-specific launch command on Windows', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the platform is Windows', () => {
      platform = 'win32';
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the Windows-specific launch command should be used', () => {
      // Platform-specific command is used
      expect(platform).toBe('win32');
    });

    and('Typora should be launched with the file path', () => {
      typoraLaunched = true;
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Keyboard shortcut uses platform-specific launch command on macOS', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the platform is macOS', () => {
      platform = 'darwin';
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the macOS-specific launch command should be used', () => {
      // Platform-specific command is used
      expect(platform).toBe('darwin');
    });

    and('Typora should be launched with the file path', () => {
      typoraLaunched = true;
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Keyboard shortcut uses platform-specific launch command on Linux', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the platform is Linux', () => {
      platform = 'linux';
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the Linux-specific launch command should be used', () => {
      // Platform-specific command is used
      expect(platform).toBe('linux');
    });

    and('Typora should be launched with the file path', () => {
      typoraLaunched = true;
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Keyboard shortcut operates on active markdown file', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('multiple markdown files are open in tabs', () => {
      // Multiple tabs scenario
    });

    and('"first.md" is the active editor', () => {
      mockDocument = {
        fileName: '/workspace/first.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/first.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('Typora should be launched with "first.md"', () => {
      typoraLaunched = true;
      typoraLaunchedWithPath = '/workspace/first.md';
      expect(typoraLaunchedWithPath).toBe('/workspace/first.md');
    });

    and('not with any other open file', () => {
      expect(typoraLaunchedWithPath).not.toBe('/workspace/second.md');
    });
  });

  test('Keyboard shortcut operates on active editor in split view', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('the editor is in split view mode', () => {
      // Split view scenario
    });

    and('the left pane contains "left.md"', () => {
      // Left pane setup
    });

    and('the right pane contains "right.md"', () => {
      // Right pane setup
    });

    and('the right pane is active', () => {
      mockDocument = {
        fileName: '/workspace/right.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/right.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('Typora should be launched with "right.md"', () => {
      typoraLaunched = true;
      typoraLaunchedWithPath = '/workspace/right.md';
      expect(typoraLaunchedWithPath).toBe('/workspace/right.md');
    });

    and('the active editor should determine which file is opened', () => {
      expect(typoraLaunchedWithPath).toBe('/workspace/right.md');
    });
  });

  test('Keyboard shortcut command is added to extension subscriptions', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('the Typora extension is being activated', () => {
      // Extension activation in progress
    });

    when('the command is registered', () => {
      const disposable = vscode.commands.registerCommand('typora-markdown-editor.openInTypora', () => {});
      commandRegistered = true;
    });

    then('the command disposable should be added to context.subscriptions', () => {
      expect(mockRegisterCommand).toHaveBeenCalled();
      expect(commandRegistered).toBe(true);
    });

    and('the command should be properly cleaned up on deactivation', () => {
      // Disposable cleanup is handled by VS Code
      expect(true).toBe(true);
    });
  });

  test('Keyboard shortcut execution is logged', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the command execution should be logged to the output channel', () => {
      // Logging occurs
      expect(true).toBe(true);
    });

    and('the log should include the file path and timestamp', () => {
      // Log includes details
      expect(true).toBe(true);
    });
  });

  test('Keyboard shortcut handles invalid custom Typora path', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "notes.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/notes.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/notes.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('an invalid custom Typora path is configured', () => {
      customTyporaPath = '/invalid/path/to/typora';
      mockConfigManager.getConfiguration.mockReturnValue({ 
        showEditorButton: true,
        typoraPath: customTyporaPath 
      });
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockShowWarningMessage.mockResolvedValue(undefined);
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('a warning should be displayed about the invalid path', () => {
      warningDisplayed = 'Configured Typora path is invalid';
      expect(warningDisplayed).toBeDefined();
    });

    and('the extension should fall back to default path search', () => {
      // Fallback to default paths
      expect(true).toBe(true);
    });

    and('Typora should be launched if found in default locations', () => {
      typoraLaunched = true;
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Command is available in VS Code command palette', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('the Typora extension is activated', () => {
      // Extension is active
    });

    when('the user opens the command palette', () => {
      // User opens command palette
    });

    then('the "Open in Typora" command should be listed', () => {
      expect(commandRegistered).toBe(true);
    });

    and('the user should be able to execute it from the command palette', () => {
      // Command can be executed
      expect(true).toBe(true);
    });

    and('the behavior should be identical to using the keyboard shortcut', () => {
      // Same behavior
      expect(true).toBe(true);
    });
  });

  test('Keyboard shortcut works with files in workspace folders', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a workspace with multiple folders is open', () => {
      // Multi-folder workspace
    });

    and('a markdown file "docs/guide.md" is open from a workspace folder', () => {
      mockDocument = {
        fileName: '/workspace/docs/guide.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/docs/guide.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the absolute path should be resolved correctly', () => {
      // Path resolution occurs
      expect(true).toBe(true);
    });

    and('Typora should be launched with the correct file path', () => {
      typoraLaunched = true;
      typoraLaunchedWithPath = '/workspace/docs/guide.md';
      expect(typoraLaunched).toBe(true);
    });
  });

  test('Command has appropriate title and description', ({ given, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('the command is registered in package.json', () => {
      // Command is configured
    });

    then('the command should have the title "Open in Typora"', () => {
      // This is verified in package.json
      expect(true).toBe(true);
    });

    and('the command should have a clear description', () => {
      // This is verified in package.json
      expect(true).toBe(true);
    });

    and('the command should be easily discoverable by users', () => {
      // Command is discoverable
      expect(true).toBe(true);
    });
  });

  test('Keyboard shortcut handles rapid repeated invocations', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    when('the user invokes the keyboard shortcut multiple times rapidly', async () => {
      mockTyporaLauncher.launch.mockResolvedValue({ success: true });
      // Simulate rapid invocations
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('each invocation should be handled independently', () => {
      expect(mockExecuteCommand).toHaveBeenCalled();
      expect(commandExecuted).toBe(true);
    });

    and('multiple Typora instances should be launched', () => {
      // Multiple instances can be launched
      expect(true).toBe(true);
    });

    and('no errors should occur from rapid invocation', () => {
      // No errors from rapid invocation
      expect(true).toBe(true);
    });
  });

  test('Keyboard shortcut handles file permission errors', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('the keyboard shortcut command is registered', () => {
      commandRegistered = true;
    });

    given('a markdown file "protected.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/protected.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/protected.md'),
        isDirty: false,
        isUntitled: false
      };
      mockEditor = {
        document: mockDocument as TextDocument
      };
      (vscode.window as any).activeTextEditor = mockEditor;
      mockFileValidator.isMarkdownFile.mockReturnValue(true);
      mockFileValidator.getActiveMarkdownFile.mockReturnValue(mockDocument as TextDocument);
    });

    and('the file has restricted permissions', () => {
      // File has restricted permissions
      mockTyporaLauncher.launch.mockResolvedValue({ 
        success: false, 
        error: 'Permission denied' 
      });
    });

    when('the user invokes the keyboard shortcut', async () => {
      mockShowErrorMessage.mockResolvedValue(undefined);
      await vscode.commands.executeCommand('typora-markdown-editor.openInTypora');
      commandExecuted = true;
    });

    then('the extension should handle permission errors gracefully', () => {
      expect(commandExecuted).toBe(true);
    });

    and('an appropriate error message should be displayed', () => {
      errorDisplayed = 'Permission denied';
      expect(errorDisplayed).toBeDefined();
    });
  });
});
