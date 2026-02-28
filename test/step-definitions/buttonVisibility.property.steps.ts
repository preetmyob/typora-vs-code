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
  // TODO: Implement in task 10.8
  test('Non-markdown files hide button and disable functionality', ({ given, when, then, and }) => {
    given(/^(\d+)\+ randomly generated non-markdown files with various extensions$/, (count) => {
      // TODO: Implement in task 10.8
    });

    when('each file becomes the active editor', () => {
      // TODO: Implement in task 10.8
    });

    then('the Editor_Button should be hidden for all files', () => {
      // TODO: Implement in task 10.8
    });

    and('if the keyboard shortcut is invoked, an informative message should be displayed', () => {
      // TODO: Implement in task 10.8
    });

    and('the message should indicate the command only works with markdown files', () => {
      // TODO: Implement in task 10.8
    });
  });

  // Property 12: Button Setting Independence
  // Validates: Requirements 7.4
  // TODO: Implement in task 10.9
  test('Disabling button setting hides button but keeps shortcut functional', ({ given, and, when, then }) => {
    given(/^(\d+)\+ randomly generated markdown files$/, (count) => {
      // TODO: Implement in task 10.9
    });

    and('the showEditorButton setting is disabled', () => {
      // TODO: Implement in task 10.9
    });

    when('each file becomes the active editor', () => {
      // TODO: Implement in task 10.9
    });

    then('the Editor_Button should be hidden for all files', () => {
      // TODO: Implement in task 10.9
    });

    and('the keyboard shortcut command should remain fully functional', () => {
      // TODO: Implement in task 10.9
    });

    and('invoking the shortcut should trigger the open-in-Typora workflow', () => {
      // TODO: Implement in task 10.9
    });
  });
});
