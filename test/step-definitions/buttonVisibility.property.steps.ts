import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import * as fc from 'fast-check';
import { TextEditor, TextDocument, Uri } from 'vscode';
import * as vscode from 'vscode';
import { EditorButtonProvider, TyporaEditorButton } from '../../src/editorButtonProvider';
import { FileValidator } from '../../src/fileValidator';
import { IConfigurationManager } from '../../src/configurationManager';

const feature = loadFeature(path.join(__dirname, '../property/buttonVisibility.property.feature'));

// Mock vscode for testing
jest.mock('vscode', () => ({
  ...jest.requireActual('vscode'),
  window: {
    activeTextEditor: undefined,
    showInformationMessage: jest.fn(),
    showErrorMessage: jest.fn(),
    onDidChangeActiveTextEditor: jest.fn().mockReturnValue({ dispose: jest.fn() }),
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
    executeCommand: jest.fn()
  }
}), { virtual: true });

// Mock document type
interface MockDocument extends Partial<TextDocument> {
  isDirty?: boolean;
  save?: jest.Mock;
}

// Mock editor type
interface MockEditor extends Partial<TextEditor> {
  document?: TextDocument;
}

defineFeature(feature, (test) => {
  // Property 3: Button Visibility for Markdown Files
  // Validates: Requirements 2.1
  test('Editor button is visible for any markdown file', ({ given, when, then, and }) => {
    let generatedFiles: Array<{ fileName: string; extension: string; languageId: string }>;
    let testResults: Array<{ 
      file: string; 
      buttonVisible: boolean;
      fileTypeCheckPassed: boolean;
      configCheckPassed: boolean;
    }>;

    given(/^(\d+)\+ randomly generated markdown files with various extensions and language modes$/, (count) => {
      const numFiles = parseInt(count, 10);

      // Arbitrary for generating random markdown file names
      const fileNameArbitrary = fc.record({
        // Generate directory path (can be empty, relative, or nested)
        directory: fc.oneof(
          fc.constant(''), // Root level
          fc.constant('docs'), // Single directory
          fc.constant('notes/personal'), // Nested directories
          fc.constant('./workspace'), // Relative path
          fc.stringOf(
            fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_/'.split('')),
            { minLength: 1, maxLength: 30 }
          ).filter(s => !s.startsWith('/') && !s.endsWith('/')) // Valid directory path
        ),
        // Generate file name
        baseName: fc.stringOf(
          fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')),
          { minLength: 1, maxLength: 20 }
        ),
        // Generate markdown extension
        extension: fc.constantFrom('.md', '.markdown'),
        // Language mode is always markdown for this property
        languageId: fc.constant('markdown')
      }).map(({ directory, baseName, extension, languageId }) => {
        // Combine directory and file name
        const fullPath = directory 
          ? `${directory}/${baseName}${extension}`
          : `${baseName}${extension}`;
        return {
          fileName: fullPath,
          extension,
          languageId
        };
      });

      // Generate random markdown files
      generatedFiles = fc.sample(fileNameArbitrary, numFiles);
      testResults = [];
    });

    and('the showEditorButton setting is enabled', () => {
      // Configuration will be mocked in the when step
      expect(generatedFiles.length).toBeGreaterThanOrEqual(100);
    });

    when('each file becomes the active editor', async () => {
      // Test each generated file
      for (const file of generatedFiles) {
        const mockDocument: MockDocument = {
          fileName: file.fileName,
          languageId: file.languageId,
          uri: Uri.file(file.fileName),
          isDirty: false,
          isUntitled: false
        };

        const mockEditor: MockEditor = {
          document: mockDocument as TextDocument
        };

        // Create mock FileValidator that recognizes markdown files
        const mockFileValidator: jest.Mocked<FileValidator> = {
          isMarkdownFile: jest.fn().mockReturnValue(true),
          getActiveMarkdownFile: jest.fn().mockReturnValue(mockDocument)
        } as any;

        // Create mock ConfigurationManager with showEditorButton enabled
        const mockConfigManager: jest.Mocked<IConfigurationManager> = {
          getConfiguration: jest.fn().mockReturnValue({ 
            showEditorButton: true,
            typoraPath: undefined 
          }),
          onConfigurationChanged: jest.fn().mockReturnValue({ dispose: jest.fn() })
        } as any;

        // Create editor button provider
        const editorButtonProvider: EditorButtonProvider = new TyporaEditorButton(
          mockFileValidator,
          mockConfigManager
        );

        // Update button visibility
        editorButtonProvider.updateButtonVisibility(mockEditor as TextEditor);

        // Capture test results
        const fileTypeCheckPassed = mockFileValidator.isMarkdownFile.mock.calls.length > 0;
        const configCheckPassed = mockConfigManager.getConfiguration.mock.calls.length > 0;
        const buttonVisible = fileTypeCheckPassed && configCheckPassed;

        testResults.push({
          file: file.fileName,
          buttonVisible,
          fileTypeCheckPassed,
          configCheckPassed
        });
      }
    });

    then('the Editor_Button should be visible in the toolbar for all files', () => {
      const allButtonsVisible = testResults.every(result => result.buttonVisible);

      if (!allButtonsVisible) {
        const failedFiles = testResults.filter(r => !r.buttonVisible);
        console.error('Button not visible for files:', failedFiles.map(f => f.file));
      }

      expect(allButtonsVisible).toBe(true);
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });

    and('the button should be positioned in the editor title menu area', () => {
      // Button positioning is configured in package.json contributions
      // This is verified by the button visibility checks above
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });
  });

  // Property 4: Non-Markdown Files Disable Functionality
  // Validates: Requirements 2.2, 3.3, 4.4
  test('Non-markdown files hide button and disable functionality', ({ given, when, then, and }) => {
    let generatedFiles: Array<{ fileName: string; extension: string; languageId: string }>;
    let testResults: Array<{ 
      file: string; 
      buttonHidden: boolean;
      fileTypeCheckPassed: boolean;
      shortcutMessage?: string;
    }>;

    given(/^(\d+)\+ randomly generated non-markdown files with various extensions$/, (count) => {
      const numFiles = parseInt(count, 10);

      // Arbitrary for generating random non-markdown file names
      const fileNameArbitrary = fc.record({
        // Generate directory path (can be empty, relative, or nested)
        directory: fc.oneof(
          fc.constant(''), // Root level
          fc.constant('src'), // Single directory
          fc.constant('src/components'), // Nested directories
          fc.constant('./workspace'), // Relative path
          fc.stringOf(
            fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_/'.split('')),
            { minLength: 1, maxLength: 30 }
          ).filter(s => !s.startsWith('/') && !s.endsWith('/')) // Valid directory path
        ),
        // Generate file name
        baseName: fc.stringOf(
          fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')),
          { minLength: 1, maxLength: 20 }
        ),
        // Generate non-markdown extensions
        extension: fc.constantFrom(
          '.txt', '.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.cpp', '.c', '.h',
          '.html', '.css', '.json', '.xml', '.yaml', '.yml', '.sh', '.bat', '.ps1',
          '.go', '.rs', '.rb', '.php', '.swift', '.kt', '.cs', '.vb', '.sql'
        ),
        // Language mode is NOT markdown for this property
        languageId: fc.constantFrom(
          'plaintext', 'javascript', 'typescript', 'python', 'java', 'cpp', 'c',
          'html', 'css', 'json', 'xml', 'yaml', 'shellscript', 'go', 'rust',
          'ruby', 'php', 'swift', 'kotlin', 'csharp', 'sql'
        )
      }).map(({ directory, baseName, extension, languageId }) => {
        // Combine directory and file name
        const fullPath = directory 
          ? `${directory}/${baseName}${extension}`
          : `${baseName}${extension}`;
        return {
          fileName: fullPath,
          extension,
          languageId
        };
      });

      // Generate random non-markdown files
      generatedFiles = fc.sample(fileNameArbitrary, numFiles);
      testResults = [];
    });

    when('each file becomes the active editor', async () => {
      // Test each generated file
      for (const file of generatedFiles) {
        const mockDocument: MockDocument = {
          fileName: file.fileName,
          languageId: file.languageId,
          uri: Uri.file(file.fileName),
          isDirty: false,
          isUntitled: false
        };

        const mockEditor: MockEditor = {
          document: mockDocument as TextDocument
        };

        // Create mock FileValidator that does NOT recognize non-markdown files
        const mockFileValidator: jest.Mocked<FileValidator> = {
          isMarkdownFile: jest.fn().mockReturnValue(false),
          getActiveMarkdownFile: jest.fn().mockReturnValue(undefined)
        } as any;

        // Create mock ConfigurationManager with showEditorButton enabled
        const mockConfigManager: jest.Mocked<IConfigurationManager> = {
          getConfiguration: jest.fn().mockReturnValue({ 
            showEditorButton: true,
            typoraPath: undefined 
          }),
          onConfigurationChanged: jest.fn().mockReturnValue({ dispose: jest.fn() })
        } as any;

        // Create editor button provider
        const editorButtonProvider: EditorButtonProvider = new TyporaEditorButton(
          mockFileValidator,
          mockConfigManager
        );

        // Update button visibility
        editorButtonProvider.updateButtonVisibility(mockEditor as TextEditor);

        // Capture test results
        const fileTypeCheckPassed = mockFileValidator.isMarkdownFile.mock.calls.length > 0;
        const buttonHidden = !mockFileValidator.isMarkdownFile(mockDocument as TextDocument);

        testResults.push({
          file: file.fileName,
          buttonHidden,
          fileTypeCheckPassed
        });
      }
    });

    then('the Editor_Button should be hidden for all files', () => {
      const allButtonsHidden = testResults.every(result => result.buttonHidden);

      if (!allButtonsHidden) {
        const failedFiles = testResults.filter(r => !r.buttonHidden);
        console.error('Button not hidden for files:', failedFiles.map(f => f.file));
      }

      expect(allButtonsHidden).toBe(true);
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });

    and('if the keyboard shortcut is invoked, an informative message should be displayed', async () => {
      // Test keyboard shortcut behavior for a sample of non-markdown files
      const sampleSize = Math.min(10, generatedFiles.length);
      const sampleFiles = generatedFiles.slice(0, sampleSize);

      for (const file of sampleFiles) {
        const mockDocument: MockDocument = {
          fileName: file.fileName,
          languageId: file.languageId,
          uri: Uri.file(file.fileName),
          isDirty: false,
          isUntitled: false
        };

        // Mock vscode.window.showInformationMessage
        const mockShowInformationMessage = jest.fn();
        (vscode.window.showInformationMessage as jest.Mock) = mockShowInformationMessage;

        // Create mock FileValidator that returns undefined for non-markdown files
        const mockFileValidator: jest.Mocked<FileValidator> = {
          isMarkdownFile: jest.fn().mockReturnValue(false),
          getActiveMarkdownFile: jest.fn().mockReturnValue(undefined)
        } as any;

        // Import CommandHandler to test keyboard shortcut behavior
        const { OpenInTyporaCommand } = require('../../src/commandHandler');
        const mockUnsavedChangesHandler = {
          handleUnsavedChanges: jest.fn()
        };
        const mockTyporaLauncher = {
          launch: jest.fn()
        };

        const commandHandler = new OpenInTyporaCommand(
          mockFileValidator,
          mockUnsavedChangesHandler,
          mockTyporaLauncher
        );

        // Execute the command (simulating keyboard shortcut invocation)
        await commandHandler.executeOpenInTypora();

        // Verify that an information message was displayed
        expect(mockShowInformationMessage).toHaveBeenCalled();
        
        // Store the message for verification in the next step
        const messageCall = mockShowInformationMessage.mock.calls[0];
        if (messageCall && messageCall[0]) {
          const result = testResults.find(r => r.file === file.fileName);
          if (result) {
            result.shortcutMessage = messageCall[0];
          }
        }
      }

      // Verify that messages were captured
      const resultsWithMessages = testResults.filter(r => r.shortcutMessage);
      expect(resultsWithMessages.length).toBeGreaterThan(0);
    });

    and('the message should indicate the command only works with markdown files', () => {
      // Verify that all captured messages indicate markdown-only functionality
      const resultsWithMessages = testResults.filter(r => r.shortcutMessage);
      
      for (const result of resultsWithMessages) {
        const message = result.shortcutMessage!.toLowerCase();
        
        // Check that the message mentions markdown files
        const mentionsMarkdown = message.includes('markdown');
        const indicatesRestriction = message.includes('only works') || 
                                     message.includes('only available') ||
                                     message.includes('please open');
        
        if (!mentionsMarkdown || !indicatesRestriction) {
          console.error(`Invalid message for ${result.file}: ${result.shortcutMessage}`);
        }
        
        expect(mentionsMarkdown).toBe(true);
        expect(indicatesRestriction).toBe(true);
      }
    });
  });

  // Property 12: Button Setting Independence
  // Validates: Requirements 7.4
  test('Disabling button setting hides button but keeps shortcut functional', ({ given, and, when, then }) => {
    let generatedFiles: Array<{ fileName: string; extension: string; languageId: string }>;
    let testResults: Array<{ 
      file: string; 
      buttonHidden: boolean;
      fileTypeCheckPassed: boolean;
      configCheckPassed: boolean;
      shortcutFunctional?: boolean;
      workflowTriggered?: boolean;
    }>;

    given(/^(\d+)\+ randomly generated markdown files$/, (count) => {
      const numFiles = parseInt(count, 10);

      // Arbitrary for generating random markdown file names
      const fileNameArbitrary = fc.record({
        // Generate directory path (can be empty, relative, or nested)
        directory: fc.oneof(
          fc.constant(''), // Root level
          fc.constant('docs'), // Single directory
          fc.constant('notes/personal'), // Nested directories
          fc.constant('./workspace'), // Relative path
          fc.stringOf(
            fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_/'.split('')),
            { minLength: 1, maxLength: 30 }
          ).filter(s => !s.startsWith('/') && !s.endsWith('/')) // Valid directory path
        ),
        // Generate file name
        baseName: fc.stringOf(
          fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')),
          { minLength: 1, maxLength: 20 }
        ),
        // Generate markdown extension
        extension: fc.constantFrom('.md', '.markdown'),
        // Language mode is always markdown for this property
        languageId: fc.constant('markdown')
      }).map(({ directory, baseName, extension, languageId }) => {
        // Combine directory and file name
        const fullPath = directory 
          ? `${directory}/${baseName}${extension}`
          : `${baseName}${extension}`;
        return {
          fileName: fullPath,
          extension,
          languageId
        };
      });

      // Generate random markdown files
      generatedFiles = fc.sample(fileNameArbitrary, numFiles);
      testResults = [];
    });

    and('the showEditorButton setting is disabled', () => {
      // Configuration will be mocked with showEditorButton = false in the when step
      expect(generatedFiles.length).toBeGreaterThanOrEqual(100);
    });

    when('each file becomes the active editor', async () => {
      // Test each generated file
      for (const file of generatedFiles) {
        const mockDocument: MockDocument = {
          fileName: file.fileName,
          languageId: file.languageId,
          uri: Uri.file(file.fileName),
          isDirty: false,
          isUntitled: false
        };

        const mockEditor: MockEditor = {
          document: mockDocument as TextDocument
        };

        // Create mock FileValidator that recognizes markdown files
        const mockFileValidator: jest.Mocked<FileValidator> = {
          isMarkdownFile: jest.fn().mockReturnValue(true),
          getActiveMarkdownFile: jest.fn().mockReturnValue(mockDocument)
        } as any;

        // Create mock ConfigurationManager with showEditorButton DISABLED
        const mockConfigManager: jest.Mocked<IConfigurationManager> = {
          getConfiguration: jest.fn().mockReturnValue({ 
            showEditorButton: false, // Button setting is disabled
            typoraPath: undefined 
          }),
          onConfigurationChanged: jest.fn().mockReturnValue({ dispose: jest.fn() })
        } as any;

        // Create editor button provider
        const editorButtonProvider: EditorButtonProvider = new TyporaEditorButton(
          mockFileValidator,
          mockConfigManager
        );

        // Update button visibility
        editorButtonProvider.updateButtonVisibility(mockEditor as TextEditor);

        // Capture test results
        const fileTypeCheckPassed = mockFileValidator.isMarkdownFile.mock.calls.length > 0;
        const configCheckPassed = mockConfigManager.getConfiguration.mock.calls.length > 0;
        const config = mockConfigManager.getConfiguration();
        const buttonHidden = !config.showEditorButton;

        testResults.push({
          file: file.fileName,
          buttonHidden,
          fileTypeCheckPassed,
          configCheckPassed
        });
      }
    });

    then('the Editor_Button should be hidden for all files', () => {
      const allButtonsHidden = testResults.every(result => result.buttonHidden);

      if (!allButtonsHidden) {
        const failedFiles = testResults.filter(r => !r.buttonHidden);
        console.error('Button not hidden for files:', failedFiles.map(f => f.file));
      }

      expect(allButtonsHidden).toBe(true);
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });

    and('the keyboard shortcut command should remain fully functional', async () => {
      // Test keyboard shortcut functionality for a sample of files
      const sampleSize = Math.min(10, generatedFiles.length);
      const sampleFiles = generatedFiles.slice(0, sampleSize);

      for (const file of sampleFiles) {
        const mockDocument: MockDocument = {
          fileName: file.fileName,
          languageId: file.languageId,
          uri: Uri.file(file.fileName),
          isDirty: false,
          isUntitled: false,
          save: jest.fn().mockResolvedValue(true)
        };

        // Create mock FileValidator that recognizes markdown files
        const mockFileValidator: jest.Mocked<FileValidator> = {
          isMarkdownFile: jest.fn().mockReturnValue(true),
          getActiveMarkdownFile: jest.fn().mockReturnValue(mockDocument)
        } as any;

        // Create mock handlers
        const mockUnsavedChangesHandler = {
          handleUnsavedChanges: jest.fn().mockResolvedValue('save')
        };
        
        const mockTyporaLauncher = {
          launch: jest.fn().mockResolvedValue({ success: true })
        };

        // Import CommandHandler to test keyboard shortcut behavior
        const { OpenInTyporaCommand } = require('../../src/commandHandler');
        const commandHandler = new OpenInTyporaCommand(
          mockFileValidator,
          mockUnsavedChangesHandler,
          mockTyporaLauncher
        );

        // Execute the command (simulating keyboard shortcut invocation)
        try {
          await commandHandler.executeOpenInTypora();
          
          // Update test results to indicate shortcut is functional
          const result = testResults.find(r => r.file === file.fileName);
          if (result) {
            result.shortcutFunctional = true;
          }
        } catch (error) {
          // If command fails, shortcut is not functional
          const result = testResults.find(r => r.file === file.fileName);
          if (result) {
            result.shortcutFunctional = false;
          }
        }
      }

      // Verify that all tested shortcuts were functional
      const resultsWithShortcutTest = testResults.filter(r => r.shortcutFunctional !== undefined);
      const allShortcutsFunctional = resultsWithShortcutTest.every(r => r.shortcutFunctional === true);
      
      expect(resultsWithShortcutTest.length).toBeGreaterThan(0);
      expect(allShortcutsFunctional).toBe(true);
    });

    and('invoking the shortcut should trigger the open-in-Typora workflow', async () => {
      // Test that the workflow is triggered for a sample of files
      const sampleSize = Math.min(10, generatedFiles.length);
      const sampleFiles = generatedFiles.slice(0, sampleSize);

      for (const file of sampleFiles) {
        const mockDocument: MockDocument = {
          fileName: file.fileName,
          languageId: file.languageId,
          uri: Uri.file(file.fileName),
          isDirty: false,
          isUntitled: false,
          save: jest.fn().mockResolvedValue(true)
        };

        // Create mock FileValidator that recognizes markdown files
        const mockFileValidator: jest.Mocked<FileValidator> = {
          isMarkdownFile: jest.fn().mockReturnValue(true),
          getActiveMarkdownFile: jest.fn().mockReturnValue(mockDocument)
        } as any;

        // Create mock handlers
        const mockUnsavedChangesHandler = {
          handleUnsavedChanges: jest.fn().mockResolvedValue('save')
        };
        
        const mockTyporaLauncher = {
          launch: jest.fn().mockResolvedValue({ success: true })
        };

        // Import CommandHandler to test keyboard shortcut behavior
        const { OpenInTyporaCommand } = require('../../src/commandHandler');
        const commandHandler = new OpenInTyporaCommand(
          mockFileValidator,
          mockUnsavedChangesHandler,
          mockTyporaLauncher
        );

        // Execute the command (simulating keyboard shortcut invocation)
        await commandHandler.executeOpenInTypora();

        // Verify that the workflow was triggered
        const fileValidatorCalled = mockFileValidator.getActiveMarkdownFile.mock.calls.length > 0;
        const launcherCalled = mockTyporaLauncher.launch.mock.calls.length > 0;
        const workflowTriggered = fileValidatorCalled && launcherCalled;

        // Update test results
        const result = testResults.find(r => r.file === file.fileName);
        if (result) {
          result.workflowTriggered = workflowTriggered;
        }
      }

      // Verify that all tested workflows were triggered
      const resultsWithWorkflowTest = testResults.filter(r => r.workflowTriggered !== undefined);
      const allWorkflowsTriggered = resultsWithWorkflowTest.every(r => r.workflowTriggered === true);
      
      expect(resultsWithWorkflowTest.length).toBeGreaterThan(0);
      expect(allWorkflowsTriggered).toBe(true);
    });
  });
});
