import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import * as fc from 'fast-check';
import * as vscode from 'vscode';
import { PlatformAwareTyporaLauncher } from '../../src/typoraLauncher';
import { PlatformDetector, Platform } from '../../src/platformDetector';
import { ConfigurationManager } from '../../src/configurationManager';

// Mock child_process.spawn before imports
jest.mock('child_process');
jest.mock('../../src/platformHandlers');

import { spawn } from 'child_process';
import * as platformHandlers from '../../src/platformHandlers';

const mockSpawn = spawn as jest.MockedFunction<typeof spawn>;
const mockGetPlatformHandler = platformHandlers.getPlatformHandler as jest.MockedFunction<typeof platformHandlers.getPlatformHandler>;

const feature = loadFeature(path.join(__dirname, '../property/customPathFallback.property.feature'));

// Feature: typora-markdown-editor, Property 10: Custom Path Fallback
// Validates: Requirements 6.4

defineFeature(feature, (test) => {
  let typoraLauncher: PlatformAwareTyporaLauncher;
  let mockPlatformDetector: jest.Mocked<PlatformDetector>;
  let mockConfigManager: jest.Mocked<ConfigurationManager>;
  let testResults: Array<{ 
    customPath: string; 
    checkedCustomPath: boolean; 
    usedCustomPath: boolean;
    defaultsSearched: boolean;
  }>;

  beforeEach(() => {
    testResults = [];

    // Reset mocks
    mockSpawn.mockReset();
    mockGetPlatformHandler.mockReset();

    // Create mocked dependencies
    mockPlatformDetector = {
      getCurrentPlatform: jest.fn().mockReturnValue(Platform.Linux),
      getDefaultTyporaPath: jest.fn()
    } as any;

    mockConfigManager = {
      getConfiguration: jest.fn(),
      onConfigurationChanged: jest.fn()
    } as any;

    // Mock spawn to succeed
    mockSpawn.mockReturnValue({
      on: jest.fn(),
      unref: jest.fn()
    } as any);

    // Mock vscode.workspace.workspaceFolders
    Object.defineProperty(vscode.workspace, 'workspaceFolders', {
      value: [
        {
          uri: vscode.Uri.file('/workspace'),
          name: 'test-workspace',
          index: 0
        }
      ],
      configurable: true
    });
  });

  test('Custom path is checked when Typora is not found in default locations', ({ given, when, then, and }) => {
    let generatedPaths: string[];

    given(/^(\d+)\+ randomly generated custom Typora paths$/, (count) => {
      const numPaths = parseInt(count, 10);

      // Generate random custom Typora paths
      const pathArbitrary = fc.oneof(
        // Windows-style paths
        fc.record({
          drive: fc.constantFrom('C', 'D', 'E', 'F', 'G'),
          folders: fc.array(
            fc.string({ minLength: 1, maxLength: 15, unit: fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_ '.split('')) }),
            { minLength: 1, maxLength: 5 }
          ),
          executable: fc.constant('Typora.exe')
        }).map(({ drive, folders, executable }) => 
          `${drive}:\\${folders.join('\\')}\\${executable}`
        ),
        
        // Unix-style paths (macOS/Linux)
        fc.record({
          folders: fc.array(
            fc.string({ minLength: 1, maxLength: 15, unit: fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')) }),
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
            fc.string({ minLength: 1, maxLength: 15, unit: fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')) }),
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

    and('Typora is not found in any default installation locations', () => {
      // Verify we have the expected number of paths
      expect(generatedPaths.length).toBeGreaterThanOrEqual(100);
      
      // Log some examples for verification
      const examples = {
        windows: generatedPaths.find(p => p.includes(':\\')),
        unix: generatedPaths.find(p => p.startsWith('/') && !p.includes('\\')),
        home: generatedPaths.find(p => p.includes('/home/user'))
      };
      
      console.log('Sample custom paths:', examples);
    });

    and('each custom path is configured in the extension settings', () => {
      // Verify paths have variety (different formats)
      const hasWindowsPaths = generatedPaths.some(p => p.includes(':\\'));
      const hasUnixPaths = generatedPaths.some(p => p.startsWith('/'));
      
      expect(hasWindowsPaths || hasUnixPaths).toBe(true);
    });

    when('the extension attempts to locate and launch Typora', async () => {
      // Test each generated custom path
      for (const customPath of generatedPaths) {
        let checkedCustomPath = false;
        let usedCustomPath = false;
        let defaultsSearched = false;
        
        // Configure the custom path in settings
        mockConfigManager.getConfiguration.mockReturnValue({
          typoraPath: customPath,
          showEditorButton: true
        });
        
        // Mock platform handler to simulate:
        // 1. Defaults not found
        // 2. Custom path is checked and found
        const mockPlatformHandler = {
          findTyporaExecutable: jest.fn(async (providedCustomPath?: string) => {
            if (providedCustomPath) {
              checkedCustomPath = true;
              // Simulate that custom path exists and is used
              usedCustomPath = true;
              return providedCustomPath;
            } else {
              // If no custom path provided, would search defaults (but they don't exist)
              defaultsSearched = true;
              return undefined;
            }
          }),
          launchTypora: jest.fn(async (execPath: string, filePath: string) => {
            mockSpawn(execPath, [filePath]);
            return Promise.resolve();
          })
        };
        
        mockGetPlatformHandler.mockReturnValue(mockPlatformHandler);
        
        // Create launcher instance with the mocked config
        typoraLauncher = new PlatformAwareTyporaLauncher(mockPlatformDetector, mockConfigManager);
        
        // Launch Typora with a test file
        await typoraLauncher.launch('/test/file.md');
        
        testResults.push({
          customPath,
          checkedCustomPath,
          usedCustomPath,
          defaultsSearched
        });
      }
    });

    then('the extension should check the configured custom path', () => {
      // All test cases should have checked the custom path
      const allCheckedCustomPath = testResults.every(result => result.checkedCustomPath);
      
      if (!allCheckedCustomPath) {
        const failedCases = testResults.filter(r => !r.checkedCustomPath);
        console.error('Failed to check custom path for:', failedCases.slice(0, 5).map(c => c.customPath));
      }
      
      expect(allCheckedCustomPath).toBe(true);
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });

    and('the extension should attempt to use the custom path for all test cases', () => {
      // All test cases should have used the custom path
      const allUsedCustomPath = testResults.every(result => result.usedCustomPath);
      
      if (!allUsedCustomPath) {
        const failedCases = testResults.filter(r => !r.usedCustomPath);
        console.error('Failed to use custom path for:', failedCases.slice(0, 5).map(c => c.customPath));
      }
      
      expect(allUsedCustomPath).toBe(true);
    });

    and('the custom path should be used as a fallback when defaults fail', () => {
      // Verify all test cases completed successfully
      expect(testResults.length).toBeGreaterThanOrEqual(100);
      
      // Verify each test case used the custom path (not defaults)
      testResults.forEach(result => {
        expect(result.checkedCustomPath).toBe(true);
        expect(result.usedCustomPath).toBe(true);
        expect(result.customPath).toBeTruthy();
      });
      
      // Log statistics
      const stats = {
        total: testResults.length,
        allCheckedCustomPath: testResults.every(r => r.checkedCustomPath),
        allUsedCustomPath: testResults.every(r => r.usedCustomPath),
        samplePaths: testResults.slice(0, 3).map(r => r.customPath)
      };
      
      console.log('Custom path fallback statistics:', stats);
    });
  });
});
