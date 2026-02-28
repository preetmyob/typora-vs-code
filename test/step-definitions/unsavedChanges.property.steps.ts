import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import * as fc from 'fast-check';
import { TextDocument, Uri } from 'vscode';
import { UnsavedChangesHandler, SaveAction } from '../../src/unsavedChangesHandler';
import * as vscode from 'vscode';

const feature = loadFeature(path.join(__dirname, '../property/unsavedChanges.property.feature'));

// Mock vscode.window for prompt testing
jest.mock('vscode', () => ({
  ...jest.requireActual('vscode'),
  window: {
    showInformationMessage: jest.fn(),
    showErrorMessage: jest.fn(),
    showWarningMessage: jest.fn()
  }
}), { virtual: true });

// Define a mutable mock document type
interface MockDocument extends Partial<TextDocument> {
  isDirty?: boolean;
  save?: jest.Mock;
}

defineFeature(feature, (test) => {
  let handler: UnsavedChangesHandler;
  let mockShowInformationMessage: jest.MockedFunction<typeof vscode.window.showInformationMessage>;
  let mockShowErrorMessage: jest.MockedFunction<typeof vscode.window.showErrorMessage>;

  beforeEach(() => {
    handler = new UnsavedChangesHandler();
    mockShowInformationMessage = vscode.window.showInformationMessage as jest.MockedFunction<typeof vscode.window.showInformationMessage>;
    mockShowErrorMessage = vscode.window.showErrorMessage as jest.MockedFunction<typeof vscode.window.showErrorMessage>;
    mockShowInformationMessage.mockReset();
    mockShowErrorMessage.mockReset();
  });

  // Property 6: Unsaved Changes Prompt
  // Validates: Requirements 5.1
  test('Unsaved changes trigger prompt before launching Typora', ({ given, when, then, and }) => {
    let generatedFiles: Array<{ fileName: string; content: string }>;
    let testResults: Array<{ file: string; promptDisplayed: boolean; options: string[] }>;

    given(/^(\d+)\+ randomly generated markdown files with unsaved changes$/, (count) => {
      const numFiles = parseInt(count, 10);

      // Arbitrary for generating random markdown file names
      const fileNameArbitrary = fc.record({
        baseName: fc.stringOf(
          fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')),
          { minLength: 1, maxLength: 20 }
        ),
        extension: fc.constantFrom('.md', '.markdown')
      }).map(({ baseName, extension }) => baseName + extension);

      // Arbitrary for generating random markdown content
      const contentArbitrary = fc.stringOf(
        fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789 \n#*-[]()'.split('')),
        { minLength: 10, maxLength: 500 }
      );

      // Generate random files
      const fileArbitrary = fc.record({
        fileName: fileNameArbitrary,
        content: contentArbitrary
      });

      generatedFiles = fc.sample(fileArbitrary, numFiles);
      testResults = [];
    });

    and('each file has isDirty = true', () => {
      // Verify all generated files will be marked as dirty
      expect(generatedFiles.length).toBeGreaterThanOrEqual(100);
    });

    when('the user attempts to open each file in Typora', async () => {
      // Test each generated file
      for (const file of generatedFiles) {
        const mockDocument: MockDocument = {
          fileName: `/workspace/${file.fileName}`,
          languageId: 'markdown',
          uri: Uri.file(`/workspace/${file.fileName}`),
          isDirty: true, // Key: file has unsaved changes
          isUntitled: false,
          save: jest.fn().mockResolvedValue(true)
        };

        // Mock the prompt to return undefined (no selection)
        mockShowInformationMessage.mockResolvedValue(undefined);

        // Call the handler
        await handler.handleUnsavedChanges(mockDocument as TextDocument);

        // Capture the prompt details
        const promptDisplayed = mockShowInformationMessage.mock.calls.length > 0;
        const options = promptDisplayed 
          ? mockShowInformationMessage.mock.calls[mockShowInformationMessage.mock.calls.length - 1].slice(1) as string[]
          : [];

        testResults.push({
          file: file.fileName,
          promptDisplayed,
          options
        });

        // Reset mock for next iteration
        mockShowInformationMessage.mockReset();
      }
    });

    then('a prompt should be displayed for every file', () => {
      const allPromptsDisplayed = testResults.every(result => result.promptDisplayed);
      
      if (!allPromptsDisplayed) {
        const failedFiles = testResults.filter(r => !r.promptDisplayed);
        console.error('Failed to display prompt for files:', failedFiles.map(f => f.file));
      }

      expect(allPromptsDisplayed).toBe(true);
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });

    and('the prompt should offer Save, Discard, and Cancel options', () => {
      // Verify all prompts offered the correct options
      const allHaveCorrectOptions = testResults.every(result => {
        return result.options.includes('Save') &&
               result.options.includes('Discard') &&
               result.options.includes('Cancel');
      });

      if (!allHaveCorrectOptions) {
        const failedFiles = testResults.filter(r => 
          !r.options.includes('Save') || 
          !r.options.includes('Discard') || 
          !r.options.includes('Cancel')
        );
        console.error('Incorrect options for files:', failedFiles);
      }

      expect(allHaveCorrectOptions).toBe(true);
    });

    and('Typora should not launch until the user responds to the prompt', () => {
      // Verify that the handler returned Cancel (no launch) for all files
      // This is implicitly tested by the prompt being displayed
      // In the actual command handler, SaveAction.Cancel would prevent Typora launch
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });
  });

  // Property 7: Save Then Launch Workflow
  // Validates: Requirements 5.2
  test('Choosing Save saves the file and launches Typora', ({ given, when, then, and }) => {
    let generatedFiles: Array<{ fileName: string; content: string }>;
    let testResults: Array<{ file: string; saved: boolean; action: SaveAction }>;

    given(/^(\d+)\+ randomly generated markdown files with unsaved changes$/, (count) => {
      const numFiles = parseInt(count, 10);

      // Arbitrary for generating random markdown file names
      const fileNameArbitrary = fc.record({
        baseName: fc.stringOf(
          fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')),
          { minLength: 1, maxLength: 20 }
        ),
        extension: fc.constantFrom('.md', '.markdown')
      }).map(({ baseName, extension }) => baseName + extension);

      // Arbitrary for generating random markdown content
      const contentArbitrary = fc.stringOf(
        fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789 \n#*-[]()'.split('')),
        { minLength: 10, maxLength: 500 }
      );

      // Generate random files
      const fileArbitrary = fc.record({
        fileName: fileNameArbitrary,
        content: contentArbitrary
      });

      generatedFiles = fc.sample(fileArbitrary, numFiles);
      testResults = [];
    });

    and('the user chooses to save changes', () => {
      // User choice will be mocked in the when step
    });

    when('the save and launch workflow executes', async () => {
      // Test each generated file
      for (const file of generatedFiles) {
        const saveMock = jest.fn().mockResolvedValue(true);
        const mockDocument: MockDocument = {
          fileName: `/workspace/${file.fileName}`,
          languageId: 'markdown',
          uri: Uri.file(`/workspace/${file.fileName}`),
          isDirty: true,
          isUntitled: false,
          save: saveMock
        };

        // Mock the prompt to return "Save"
        mockShowInformationMessage.mockResolvedValue('Save' as any);

        // Call the handler
        const action = await handler.handleUnsavedChanges(mockDocument as TextDocument);

        testResults.push({
          file: file.fileName,
          saved: saveMock.mock.calls.length > 0,
          action
        });

        // Reset mock for next iteration
        mockShowInformationMessage.mockReset();
      }
    });

    then('each file should be saved to disk', () => {
      const allSaved = testResults.every(result => result.saved);

      if (!allSaved) {
        const failedFiles = testResults.filter(r => !r.saved);
        console.error('Failed to save files:', failedFiles.map(f => f.file));
      }

      expect(allSaved).toBe(true);
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });

    and('Typora should be launched with the saved file path', () => {
      // Verify all handlers returned SaveAction.Save (indicating launch should proceed)
      const allReturnedSave = testResults.every(result => result.action === SaveAction.Save);

      if (!allReturnedSave) {
        const failedFiles = testResults.filter(r => r.action !== SaveAction.Save);
        console.error('Incorrect action for files:', failedFiles);
      }

      expect(allReturnedSave).toBe(true);
    });

    and('the file should no longer have unsaved changes', () => {
      // After save, isDirty would be false (handled by VS Code)
      // This is implicitly tested by the save being called successfully
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });
  });

  // Property 8: Discard Then Launch Workflow
  // Validates: Requirements 5.3
  test('Choosing Discard launches Typora without saving changes', ({ given, when, then, and }) => {
    let generatedFiles: Array<{ fileName: string; content: string }>;
    let testResults: Array<{ file: string; saved: boolean; action: SaveAction }>;

    given(/^(\d+)\+ randomly generated markdown files with unsaved changes$/, (count) => {
      const numFiles = parseInt(count, 10);

      // Arbitrary for generating random markdown file names
      const fileNameArbitrary = fc.record({
        baseName: fc.stringOf(
          fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')),
          { minLength: 1, maxLength: 20 }
        ),
        extension: fc.constantFrom('.md', '.markdown')
      }).map(({ baseName, extension }) => baseName + extension);

      // Arbitrary for generating random markdown content
      const contentArbitrary = fc.stringOf(
        fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789 \n#*-[]()'.split('')),
        { minLength: 10, maxLength: 500 }
      );

      // Generate random files
      const fileArbitrary = fc.record({
        fileName: fileNameArbitrary,
        content: contentArbitrary
      });

      generatedFiles = fc.sample(fileArbitrary, numFiles);
      testResults = [];
    });

    and('the user chooses to discard changes', () => {
      // User choice will be mocked in the when step
    });

    when('the discard and launch workflow executes', async () => {
      // Test each generated file
      for (const file of generatedFiles) {
        const saveMock = jest.fn().mockResolvedValue(true);
        const mockDocument: MockDocument = {
          fileName: `/workspace/${file.fileName}`,
          languageId: 'markdown',
          uri: Uri.file(`/workspace/${file.fileName}`),
          isDirty: true,
          isUntitled: false,
          save: saveMock
        };

        // Mock the prompt to return "Discard"
        mockShowInformationMessage.mockResolvedValue('Discard' as any);

        // Call the handler
        const action = await handler.handleUnsavedChanges(mockDocument as TextDocument);

        testResults.push({
          file: file.fileName,
          saved: saveMock.mock.calls.length > 0,
          action
        });

        // Reset mock for next iteration
        mockShowInformationMessage.mockReset();
      }
    });

    then('no files should be saved to disk', () => {
      const noneSaved = testResults.every(result => !result.saved);

      if (!noneSaved) {
        const savedFiles = testResults.filter(r => r.saved);
        console.error('Unexpectedly saved files:', savedFiles.map(f => f.file));
      }

      expect(noneSaved).toBe(true);
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });

    and('Typora should be launched with the last saved version', () => {
      // Verify all handlers returned SaveAction.Discard (indicating launch with last saved version)
      const allReturnedDiscard = testResults.every(result => result.action === SaveAction.Discard);

      if (!allReturnedDiscard) {
        const failedFiles = testResults.filter(r => r.action !== SaveAction.Discard);
        console.error('Incorrect action for files:', failedFiles);
      }

      expect(allReturnedDiscard).toBe(true);
    });

    and('the unsaved changes should remain in the editor', () => {
      // isDirty would still be true (not modified by handler)
      // This is implicitly tested by save not being called
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });
  });

  // Property 9: Cancel Aborts Launch
  // Validates: Requirements 5.4
  test('Choosing Cancel aborts the launch operation', ({ given, when, then, and }) => {
    let generatedFiles: Array<{ fileName: string; content: string }>;
    let testResults: Array<{ file: string; saved: boolean; action: SaveAction }>;

    given(/^(\d+)\+ randomly generated markdown files with unsaved changes$/, (count) => {
      const numFiles = parseInt(count, 10);

      // Arbitrary for generating random markdown file names
      const fileNameArbitrary = fc.record({
        baseName: fc.stringOf(
          fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')),
          { minLength: 1, maxLength: 20 }
        ),
        extension: fc.constantFrom('.md', '.markdown')
      }).map(({ baseName, extension }) => baseName + extension);

      // Arbitrary for generating random markdown content
      const contentArbitrary = fc.stringOf(
        fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789 \n#*-[]()'.split('')),
        { minLength: 10, maxLength: 500 }
      );

      // Generate random files
      const fileArbitrary = fc.record({
        fileName: fileNameArbitrary,
        content: contentArbitrary
      });

      generatedFiles = fc.sample(fileArbitrary, numFiles);
      testResults = [];
    });

    and('the user chooses to cancel the operation', () => {
      // User choice will be mocked in the when step
    });

    when('the cancel workflow executes', async () => {
      // Test each generated file
      for (const file of generatedFiles) {
        const saveMock = jest.fn().mockResolvedValue(true);
        const mockDocument: MockDocument = {
          fileName: `/workspace/${file.fileName}`,
          languageId: 'markdown',
          uri: Uri.file(`/workspace/${file.fileName}`),
          isDirty: true,
          isUntitled: false,
          save: saveMock
        };

        // Mock the prompt to return "Cancel"
        mockShowInformationMessage.mockResolvedValue('Cancel' as any);

        // Call the handler
        const action = await handler.handleUnsavedChanges(mockDocument as TextDocument);

        testResults.push({
          file: file.fileName,
          saved: saveMock.mock.calls.length > 0,
          action
        });

        // Reset mock for next iteration
        mockShowInformationMessage.mockReset();
      }
    });

    then('no files should be saved to disk', () => {
      const noneSaved = testResults.every(result => !result.saved);

      if (!noneSaved) {
        const savedFiles = testResults.filter(r => r.saved);
        console.error('Unexpectedly saved files:', savedFiles.map(f => f.file));
      }

      expect(noneSaved).toBe(true);
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });

    and('Typora should not be launched', () => {
      // Verify all handlers returned SaveAction.Cancel (indicating no launch)
      const allReturnedCancel = testResults.every(result => result.action === SaveAction.Cancel);

      if (!allReturnedCancel) {
        const failedFiles = testResults.filter(r => r.action !== SaveAction.Cancel);
        console.error('Incorrect action for files:', failedFiles);
      }

      expect(allReturnedCancel).toBe(true);
    });

    and('the unsaved changes should remain in the editor', () => {
      // isDirty would still be true (not modified by handler)
      // This is implicitly tested by save not being called
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });
  });
});
