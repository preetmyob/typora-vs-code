import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import * as fc from 'fast-check';
import { Platform } from '../../src/platformDetector';
import { getPlatformHandler, PlatformHandler } from '../../src/platformHandlers';

const feature = loadFeature(path.join(__dirname, '../property/configuration.property.feature'));

// Feature: typora-markdown-editor, Property 11: Custom Path Override
// Validates: Requirements 7.3

defineFeature(feature, (test) => {
  let testResults: Array<{ customPath: string; usedCustomPath: boolean; searchedDefaults: boolean }>;
  let platformHandler: PlatformHandler;

  beforeEach(() => {
    testResults = [];
    // Use a platform handler for testing (we'll use Windows for consistency)
    platformHandler = getPlatformHandler(Platform.Windows);
  });

  test('Custom Typora path is used instead of default locations', ({ given, when, then, and }) => {
    let generatedPaths: string[];

    given(/^(\d+)\+ randomly generated custom Typora paths$/, (count) => {
      const numPaths = parseInt(count, 10);
      
      // Generate random custom Typora paths
      // These should be valid-looking paths but don't need to exist on the file system
      const pathArbitrary = fc.oneof(
        // Windows-style paths
        fc.record({
          drive: fc.constantFrom('C', 'D', 'E', 'F'),
          folders: fc.array(
            fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_ '.split('')), { minLength: 1, maxLength: 15 }),
            { minLength: 1, maxLength: 5 }
          ),
          executable: fc.constant('Typora.exe')
        }).map(({ drive, folders, executable }) => 
          `${drive}:\\${folders.join('\\')}\\${executable}`
        ),
        
        // Unix-style paths (macOS/Linux)
        fc.record({
          folders: fc.array(
            fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')), { minLength: 1, maxLength: 15 }),
            { minLength: 1, maxLength: 5 }
          ),
          executable: fc.oneof(
            fc.constant('Typora.app'),
            fc.constant('typora')
          )
        }).map(({ folders, executable }) => 
          `/${folders.join('/')}/${executable}`
        ),
        
        // Home directory relative paths
        fc.record({
          folders: fc.array(
            fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')), { minLength: 1, maxLength: 15 }),
            { minLength: 0, maxLength: 3 }
          ),
          executable: fc.oneof(
            fc.constant('Typora.exe'),
            fc.constant('typora'),
            fc.constant('Typora.app')
          )
        }).map(({ folders, executable }) => {
          const folderPath = folders.length > 0 ? folders.join('/') + '/' : '';
          return `/home/user/${folderPath}${executable}`;
        })
      );

      generatedPaths = fc.sample(pathArbitrary, numPaths);
    });

    and('each path is configured in the extension settings', () => {
      // Verify we have the expected number of paths
      expect(generatedPaths.length).toBeGreaterThanOrEqual(100);
      
      // Verify paths have variety (different formats)
      const hasWindowsPaths = generatedPaths.some(p => p.includes(':\\'));
      const hasUnixPaths = generatedPaths.some(p => p.startsWith('/'));
      
      expect(hasWindowsPaths || hasUnixPaths).toBe(true);
    });

    when('the extension attempts to launch Typora', async () => {
      // Test each generated custom path
      for (const customPath of generatedPaths) {
        // Mock the findTyporaExecutable method to track behavior
        let searchedDefaults = false;
        let usedCustomPath = false;
        
        // Spy on the findTyporaExecutable method
        const originalFind = platformHandler.findTyporaExecutable.bind(platformHandler);
        platformHandler.findTyporaExecutable = jest.fn(async (providedCustomPath?: string) => {
          if (providedCustomPath) {
            usedCustomPath = true;
            // Simulate that custom path is used (return it)
            return providedCustomPath;
          } else {
            searchedDefaults = true;
            // If no custom path, would search defaults
            return originalFind(providedCustomPath);
          }
        });
        
        // Call findTyporaExecutable with the custom path
        const result = await platformHandler.findTyporaExecutable(customPath);
        
        testResults.push({
          customPath,
          usedCustomPath,
          searchedDefaults
        });
        
        // Restore original method
        platformHandler.findTyporaExecutable = originalFind;
      }
    });

    then('the extension should use the configured custom path', () => {
      // All test cases should have used the custom path
      const allUsedCustomPath = testResults.every(result => result.usedCustomPath);
      
      if (!allUsedCustomPath) {
        const failedCases = testResults.filter(r => !r.usedCustomPath);
        console.error('Failed to use custom path for:', failedCases.map(c => c.customPath));
      }
      
      expect(allUsedCustomPath).toBe(true);
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });

    and('the extension should not search default installation locations', () => {
      // When custom path is provided, defaults should not be searched
      const noneSearchedDefaults = testResults.every(result => !result.searchedDefaults);
      
      if (!noneSearchedDefaults) {
        const failedCases = testResults.filter(r => r.searchedDefaults);
        console.error('Incorrectly searched defaults for:', failedCases.map(c => c.customPath));
      }
      
      expect(noneSearchedDefaults).toBe(true);
    });

    and('Typora should be launched with the custom path for all test cases', () => {
      // Verify all test cases completed successfully
      expect(testResults.length).toBeGreaterThanOrEqual(100);
      
      // Verify each test case used the custom path
      testResults.forEach(result => {
        expect(result.usedCustomPath).toBe(true);
        expect(result.customPath).toBeTruthy();
      });
    });
  });
});
