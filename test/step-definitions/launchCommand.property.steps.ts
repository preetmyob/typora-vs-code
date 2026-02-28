import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import * as fc from 'fast-check';
import { TextDocument, Uri } from 'vscode';
import { OpenInTyporaCommand } from '../../src/commandHandler';
import { FileValidator } from '../../src/fileValidator';
import { IUnsavedChangesHandler, SaveAction } from '../../src/unsavedChangesHandler';
import { TyporaLauncher, LaunchResult } from '../../src/typoraLauncher';
import * as vscode from 'vscode';

const feature = loadFeature(path.join(__dirname, '../property/launchCommand.property.feature'));

// Mock vscode.window for output channel
jest.mock('vscode', () => ({
  ...jest.requireActual('vscode'),
  window: {
    createOutputChannel: jest.fn().mockReturnValue({
      appendLine: jest.fn(),
      append: jest.fn(),
      clear: jest.fn(),
      show: jest.fn(),
      hide: jest.fn(),
      dispose: jest.fn()
    }),
    showInformationMessage: jest.fn(),
    showErrorMessage: jest.fn(),
    showWarningMessage: jest.fn()
  }
}), { virtual: true });

// Mock document type
interface MockDocument extends Partial<TextDocument> {
  isDirty?: boolean;
  save?: jest.Mock;
}

defineFeature(feature, (test) => {
  // Property 1: Launch Command Passes Correct File Path
  // Validates: Requirements 1.1, 1.2
  test('Launch command passes correct file path for any markdown file and trigger method', ({ given, when, then, and }) => {
    let generatedFiles: Array<{ filePath: string; triggerMethod: string }>;
    let testResults: Array<{ 
      file: string; 
      triggerMethod: string;
      launchedWithCorrectPath: boolean;
      actualPath?: string;
    }>;

    given(/^(\d+)\+ randomly generated markdown file paths$/, (count) => {
      const numFiles = parseInt(count, 10);

      // Arbitrary for generating random markdown file paths
      const filePathArbitrary = fc.record({
        // Generate directory path (can be empty, relative, or nested)
        directory: fc.oneof(
          fc.constant(''), // Root level
          fc.constant('docs'), // Single directory
          fc.constant('notes/personal'), // Nested directories
          fc.constant('./workspace'), // Relative path
          fc.constant('../parent/docs'), // Parent relative path
          fc.stringOf(
            fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_/'.split('')),
            { minLength: 1, maxLength: 30 }
          ).filter(s => !s.startsWith('/') && !s.endsWith('/')) // Valid directory path
        ),
        // Generate file name
        fileName: fc.stringOf(
          fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')),
          { minLength: 1, maxLength: 20 }
        ),
        // Generate markdown extension
        extension: fc.constantFrom('.md', '.markdown')
      }).map(({ directory, fileName, extension }) => {
        // Combine directory and file name
        const fullPath = directory 
          ? `${directory}/${fileName}${extension}`
          : `${fileName}${extension}`;
        return fullPath;
      });

      // Generate random file paths
      generatedFiles = fc.sample(filePathArbitrary, numFiles).map(filePath => ({
        filePath,
        triggerMethod: 'button' // Will be varied in next step
      }));
      
      testResults = [];
    });

    and('various trigger methods including button click and keyboard shortcut', () => {
      // Vary the trigger methods across the generated files
      // Alternate between button click and keyboard shortcut
      generatedFiles = generatedFiles.map((file, index) => ({
        ...file,
        triggerMethod: index % 2 === 0 ? 'button' : 'keyboard'
      }));

      // Verify we have both trigger methods represented
      const hasButton = generatedFiles.some(f => f.triggerMethod === 'button');
      const hasKeyboard = generatedFiles.some(f => f.triggerMethod === 'keyboard');
      
      expect(hasButton).toBe(true);
      expect(hasKeyboard).toBe(true);
      expect(generatedFiles.length).toBeGreaterThanOrEqual(100);
    });

    when('the user triggers the open-in-Typora command', async () => {
      // Test each generated file with its trigger method
      for (const file of generatedFiles) {
        // Create mock document
        const mockDocument: MockDocument = {
          fileName: file.filePath,
          languageId: 'markdown',
          uri: Uri.file(file.filePath),
          isDirty: false,
          isUntitled: false,
          save: jest.fn().mockResolvedValue(true)
        };

        // Track the path passed to Typora launcher
        let capturedPath: string | undefined;

        // Create mock FileValidator that returns our mock document
        const mockFileValidator: FileValidator = {
          isMarkdownFile: jest.fn().mockReturnValue(true),
          getActiveMarkdownFile: jest.fn().mockReturnValue(mockDocument)
        };

        // Create mock UnsavedChangesHandler that returns no action needed
        const mockUnsavedChangesHandler: IUnsavedChangesHandler = {
          handleUnsavedChanges: jest.fn().mockResolvedValue(SaveAction.Discard)
        };

        // Create mock TyporaLauncher that captures the file path
        const mockTyporaLauncher: TyporaLauncher = {
          launch: jest.fn().mockImplementation(async (filePath: string): Promise<LaunchResult> => {
            capturedPath = filePath;
            return { success: true };
          })
        };

        // Create command handler with mocks
        const commandHandler = new OpenInTyporaCommand(
          mockFileValidator,
          mockUnsavedChangesHandler,
          mockTyporaLauncher
        );

        // Execute the command (trigger method doesn't affect the command execution,
        // both button and keyboard shortcut call the same executeOpenInTypora method)
        await commandHandler.executeOpenInTypora();

        // Verify Typora launcher was called with the correct path
        const launcherMock = mockTyporaLauncher.launch as jest.Mock;
        const launchedWithCorrectPath = launcherMock.mock.calls.length > 0 &&
                                        launcherMock.mock.calls[0][0] === file.filePath;

        testResults.push({
          file: file.filePath,
          triggerMethod: file.triggerMethod,
          launchedWithCorrectPath,
          actualPath: capturedPath
        });
      }
    });

    then('Typora should be launched with the exact file path as an argument', () => {
      const allLaunchedCorrectly = testResults.every(result => result.launchedWithCorrectPath);

      if (!allLaunchedCorrectly) {
        const failedFiles = testResults.filter(r => !r.launchedWithCorrectPath);
        console.error('Failed to launch with correct path for files:', 
          failedFiles.map(f => ({
            expected: f.file,
            actual: f.actualPath,
            triggerMethod: f.triggerMethod
          }))
        );
      }

      expect(allLaunchedCorrectly).toBe(true);
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });

    and('this property should hold for all combinations of files and trigger methods', () => {
      // Verify property holds for both trigger methods
      const buttonResults = testResults.filter(r => r.triggerMethod === 'button');
      const keyboardResults = testResults.filter(r => r.triggerMethod === 'keyboard');

      const allButtonCorrect = buttonResults.every(r => r.launchedWithCorrectPath);
      const allKeyboardCorrect = keyboardResults.every(r => r.launchedWithCorrectPath);

      if (!allButtonCorrect) {
        const failedButton = buttonResults.filter(r => !r.launchedWithCorrectPath);
        console.error('Failed button trigger for files:', failedButton.map(f => f.file));
      }

      if (!allKeyboardCorrect) {
        const failedKeyboard = keyboardResults.filter(r => !r.launchedWithCorrectPath);
        console.error('Failed keyboard trigger for files:', failedKeyboard.map(f => f.file));
      }

      expect(allButtonCorrect).toBe(true);
      expect(allKeyboardCorrect).toBe(true);
      expect(buttonResults.length).toBeGreaterThan(0);
      expect(keyboardResults.length).toBeGreaterThan(0);
    });
  });
});
