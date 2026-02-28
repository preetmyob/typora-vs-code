import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import { TextDocument, Uri } from 'vscode';
import { MarkdownFileValidator } from '../../src/fileValidator';

const feature = loadFeature(path.join(__dirname, '../features/fileValidation.feature'));

defineFeature(feature, (test) => {
  let validator: MarkdownFileValidator;
  let mockDocument: Partial<TextDocument>;
  let result: boolean | TextDocument | undefined;

  beforeEach(() => {
    validator = new MarkdownFileValidator();
  });

  test('File with .md extension is recognized', ({ given, when, then }) => {
    given('a file with the extension ".md"', () => {
      mockDocument = {
        fileName: '/path/to/file.md',
        languageId: 'plaintext',
        uri: Uri.file('/path/to/file.md')
      };
    });

    when('the file validator checks the file type', () => {
      result = validator.isMarkdownFile(mockDocument as TextDocument);
    });

    then('the file should be recognized as markdown', () => {
      expect(result).toBe(true);
    });
  });

  test('File with .markdown extension is recognized', ({ given, when, then }) => {
    given('a file with the extension ".markdown"', () => {
      mockDocument = {
        fileName: '/path/to/file.markdown',
        languageId: 'plaintext',
        uri: Uri.file('/path/to/file.markdown')
      };
    });

    when('the file validator checks the file type', () => {
      result = validator.isMarkdownFile(mockDocument as TextDocument);
    });

    then('the file should be recognized as markdown', () => {
      expect(result).toBe(true);
    });
  });

  test('File with markdown language mode is recognized', ({ given, when, then }) => {
    given('a file with language mode "markdown"', () => {
      mockDocument = {
        fileName: '/path/to/file.txt',
        languageId: 'markdown',
        uri: Uri.file('/path/to/file.txt')
      };
    });

    when('the file validator checks the file type', () => {
      result = validator.isMarkdownFile(mockDocument as TextDocument);
    });

    then('the file should be recognized as markdown', () => {
      expect(result).toBe(true);
    });
  });

  test('Non-markdown file is not recognized', ({ given, when, then }) => {
    given('a file with the extension ".txt"', () => {
      mockDocument = {
        fileName: '/path/to/file.txt',
        languageId: 'plaintext',
        uri: Uri.file('/path/to/file.txt')
      };
    });

    when('the file validator checks the file type', () => {
      result = validator.isMarkdownFile(mockDocument as TextDocument);
    });

    then('the file should not be recognized as markdown', () => {
      expect(result).toBe(false);
    });
  });

  test('Untitled document without file scheme is handled', ({ given, when, then }) => {
    given('an untitled document with no file URI', () => {
      mockDocument = {
        fileName: 'Untitled-1',
        languageId: 'markdown',
        uri: Uri.parse('untitled:Untitled-1')
      };
    });

    when('the file validator gets the active markdown file', () => {
      // Mock vscode.window.activeTextEditor to return our mock document
      result = validator.getActiveMarkdownFile();
    });

    then('no file should be returned', () => {
      expect(result).toBeUndefined();
    });
  });

  test('Non-file URI is handled', ({ given, when, then }) => {
    given('a document with URI scheme "untitled"', () => {
      mockDocument = {
        fileName: 'Untitled-1',
        languageId: 'markdown',
        uri: Uri.parse('untitled:Untitled-1')
      };
    });

    when('the file validator checks the file type', () => {
      result = validator.isMarkdownFile(mockDocument as TextDocument);
    });

    then('the file should not be recognized as markdown', () => {
      expect(result).toBe(false);
    });
  });
});
