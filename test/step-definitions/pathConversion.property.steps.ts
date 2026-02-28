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

const feature = loadFeature(path.join(__dirname, '../property/pathConversion.property.feature'));

// Feature: typora-markdown-editor, Property 2: Absolute Path Conversion
// Validates: Requirements 1.4

defineFeature(feature, (test) => {
  let typoraLauncher: PlatformAwareTyporaLauncher;
  let mockPlatformDetector: jest.Mocked<PlatformDetector>;
  let mockConfigManager: jest.Mocked<ConfigurationManager>;
  let testResults: Array<{ inputPath: string; absolutePath: string; isAbsolute: boolean }>;
  let capturedPaths: string[];

  beforeEach(() => {
    testResults = [];
    capturedPaths = [];

    // Reset mocks
    mockSpawn.mockReset();
    mockGetPlatformHandler.mockReset();

    // Create mocked dependencies
    mockPlatformDetector = {
      getCurrentPlatform: jest.fn().mockReturnValue(Platform.Linux),
      getDefaultTyporaPath: jest.fn()
    } as any;

    mockConfigManager = {
      getConfiguration: jest.fn().mockReturnValue({
        typoraPath: undefined,
        showEditorButton: true
      }),
      onConfigurationChanged: jest.fn()
    } as any;

    // Mock platform handler to capture the file path passed to Typora
    const mockPlatformHandler = {
      findTyporaExecutable: jest.fn().mockResolvedValue('/usr/bin/typora'),
      launchTypora: jest.fn().mockImplementation((execPath: string, filePath: string) => {
        capturedPaths.push(filePath);
        mockSpawn(execPath, [filePath]);
        return Promise.resolve();
      })
    };
    mockGetPlatformHandler.mockReturnValue(mockPlatformHandler);

    // Mock spawn to succeed
    mockSpawn.mockReturnValue({
      on: jest.fn(),
      unref: jest.fn()
    } as any);

    // Mock vscode.workspace.workspaceFolders for workspace-relative path resolution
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

    // Create launcher instance
    typoraLauncher = new PlatformAwareTyporaLauncher(mockPlatformDetector, mockConfigManager);
  });

  test('All file paths are converted to absolute form before launching Typora', ({ given, when, then, and }) => {
    let generatedPaths: Array<{ type: string; path: string }>;

    given(/^(\d+)\+ randomly generated file paths of various types$/, (count) => {
      const numPaths = parseInt(count, 10);

      // Generate random file paths of different types
      const pathArbitrary = fc.oneof(
        // Relative paths (no leading slash or drive letter)
        fc.record({
          type: fc.constant('relative'),
          folders: fc.array(
            fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')), { minLength: 1, maxLength: 10 }),
            { minLength: 1, maxLength: 3 }
          ),
          filename: fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')), { minLength: 1, maxLength: 15 }),
          extension: fc.constant('.md')
        }).map(({ type, folders, filename, extension }) => ({
          type,
          path: `${folders.join('/')}/${filename}${extension}`
        })),

        // Workspace-relative paths (starting with ./)
        fc.record({
          type: fc.constant('workspace-relative'),
          filename: fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')), { minLength: 1, maxLength: 15 }),
          extension: fc.constant('.md')
        }).map(({ type, filename, extension }) => ({
          type,
          path: `./${filename}${extension}`
        })),

        // Workspace-relative paths with subdirectories
        fc.record({
          type: fc.constant('workspace-relative'),
          folders: fc.array(
            fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')), { minLength: 1, maxLength: 10 }),
            { minLength: 1, maxLength: 2 }
          ),
          filename: fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')), { minLength: 1, maxLength: 15 }),
          extension: fc.constant('.md')
        }).map(({ type, folders, filename, extension }) => ({
          type,
          path: `./${folders.join('/')}/${filename}${extension}`
        })),

        // Absolute Unix paths
        fc.record({
          type: fc.constant('absolute'),
          folders: fc.array(
            fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')), { minLength: 1, maxLength: 10 }),
            { minLength: 1, maxLength: 4 }
          ),
          filename: fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')), { minLength: 1, maxLength: 15 }),
          extension: fc.constant('.md')
        }).map(({ type, folders, filename, extension }) => ({
          type,
          path: `/${folders.join('/')}/${filename}${extension}`
        })),

        // Absolute Windows paths
        fc.record({
          type: fc.constant('absolute'),
          drive: fc.constantFrom('C', 'D', 'E'),
          folders: fc.array(
            fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')), { minLength: 1, maxLength: 10 }),
            { minLength: 1, maxLength: 4 }
          ),
          filename: fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789-_'.split('')), { minLength: 1, maxLength: 15 }),
          extension: fc.constant('.md')
        }).map(({ type, drive, folders, filename, extension }) => ({
          type,
          path: `${drive}:\\${folders.join('\\')}\\${filename}${extension}`
        }))
      );

      generatedPaths = fc.sample(pathArbitrary, numPaths);
    });

    and('the paths include relative paths, workspace-relative paths, and absolute paths', () => {
      // Verify we have a variety of path types
      const pathTypes = new Set(generatedPaths.map(p => p.type));
      
      expect(pathTypes.has('relative') || pathTypes.has('workspace-relative') || pathTypes.has('absolute')).toBe(true);
      expect(generatedPaths.length).toBeGreaterThanOrEqual(100);

      // Log some examples for verification
      const examples = {
        relative: generatedPaths.find(p => p.type === 'relative')?.path,
        workspaceRelative: generatedPaths.find(p => p.type === 'workspace-relative')?.path,
        absolute: generatedPaths.find(p => p.type === 'absolute')?.path
      };
      
      console.log('Sample paths:', examples);
    });

    when('the extension launches Typora with each path', async () => {
      // Test each generated path
      for (const { type, path: inputPath } of generatedPaths) {
        // Clear captured paths for this iteration
        capturedPaths = [];
        
        // Launch Typora with the path
        const result = await typoraLauncher.launch(inputPath);
        
        // Get the path that was actually passed to Typora
        const passedPath = capturedPaths[0] || '';
        
        testResults.push({
          inputPath,
          absolutePath: passedPath,
          isAbsolute: path.isAbsolute(passedPath)
        });
      }
    });

    then('all paths should be converted to absolute file system paths', () => {
      // All paths passed to Typora should be absolute
      const allAbsolute = testResults.every(result => result.isAbsolute);
      
      if (!allAbsolute) {
        const failedCases = testResults.filter(r => !r.isAbsolute);
        console.error('Non-absolute paths found:', failedCases.slice(0, 5));
      }
      
      expect(allAbsolute).toBe(true);
      expect(testResults.length).toBeGreaterThanOrEqual(100);
    });

    and('Typora should receive only absolute paths for all test cases', () => {
      // Verify each test case resulted in an absolute path
      testResults.forEach(result => {
        expect(result.isAbsolute).toBe(true);
        expect(result.absolutePath).toBeTruthy();
        
        // Verify the path doesn't start with ./ or contain relative segments
        expect(result.absolutePath).not.toMatch(/^\.\//);
        expect(result.absolutePath).not.toMatch(/\/\.\//);
      });
      
      // Log statistics
      const stats = {
        total: testResults.length,
        allAbsolute: testResults.every(r => r.isAbsolute),
        sampleOutputs: testResults.slice(0, 3).map(r => ({
          input: r.inputPath,
          output: r.absolutePath
        }))
      };
      
      console.log('Path conversion statistics:', stats);
    });
  });
});
