import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import * as fc from 'fast-check';
import { TextDocument, Uri } from 'vscode';
import { MarkdownFileValidator } from '../../src/fileValidator';

const feature = loadFeature(path.join(__dirname, '../property/fileRecognition.property.feature'));

defineFeature(feature, (test) => {
  let validator: MarkdownFileValidator;
  let testResults: Array<{ file: string; recognized: boolean }>;

  beforeEach(() => {
    validator = new MarkdownFileValidator();
    testResults = [];
  });

  test('Files with markdown language mode are recognized regardless of extension', ({ given, when, then, and }) => {
    let generatedFiles: Array<{ baseName: string; extension: string }>;

    given(/^(\d+)\+ randomly generated files with markdown language mode$/, (count) => {
      const numFiles = parseInt(count, 10);
      
      // Generate random files with markdown language mode but non-standard extensions
      const fileArbitrary = fc.record({
        baseName: fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')), { minLength: 1, maxLength: 20 }),
        extension: fc.oneof(
          // Non-standard extensions that are NOT .md or .markdown
          fc.constant('.txt'),
          fc.constant('.text'),
          fc.constant('.doc'),
          fc.constant('.note'),
          fc.constant('.mdown'),
          fc.constant('.mkd'),
          fc.constant('.mdwn'),
          fc.constant('.mdtext'),
          fc.constant('.mdtxt'),
          fc.constant('.rmd'),
          fc.constant(''), // No extension
          fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz'.split('')), { minLength: 2, maxLength: 5 }).map(s => '.' + s)
        )
      });

      generatedFiles = fc.sample(fileArbitrary, numFiles);
    });

    and('the files have various non-standard extensions', () => {
      // Verify we have a variety of extensions
      const extensions = new Set(generatedFiles.map(f => f.extension));
      expect(extensions.size).toBeGreaterThan(1);
      
      // Verify none are standard markdown extensions
      generatedFiles.forEach(file => {
        const fullName = file.baseName + file.extension;
        expect(fullName.toLowerCase()).not.toMatch(/\.(md|markdown)$/);
      });
    });

    when('the file validator checks each file type', () => {
      // Test each generated file
      generatedFiles.forEach(file => {
        const fileName = file.baseName + file.extension;
        const mockDocument: Partial<TextDocument> = {
          fileName: `/path/to/${fileName}`,
          languageId: 'markdown', // Key: language mode is set to markdown
          uri: Uri.file(`/path/to/${fileName}`)
        };

        const recognized = validator.isMarkdownFile(mockDocument as TextDocument);
        testResults.push({ file: fileName, recognized });
      });
    });

    then('all files should be recognized as markdown', () => {
      // All files should be recognized because they have markdown language mode
      const allRecognized = testResults.every(result => result.recognized);
      
      if (!allRecognized) {
        const failedFiles = testResults.filter(r => !r.recognized);
        console.error('Failed to recognize files:', failedFiles);
      }
      
      expect(allRecognized).toBe(true);
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });

    and('the extension functionality should be enabled for all files', () => {
      // Verify that all files would enable extension functionality
      // This is implicitly tested by the recognition check above
      testResults.forEach(result => {
        expect(result.recognized).toBe(true);
      });
    });
  });
});
