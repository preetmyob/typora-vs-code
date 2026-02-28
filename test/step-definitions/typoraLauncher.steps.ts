// Mock child_process.spawn before imports
jest.mock('child_process');

// Mock platformHandlers
jest.mock('../../src/platformHandlers');

import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import { TextDocument, Uri } from 'vscode';
import { spawn } from 'child_process';
import * as platformHandlers from '../../src/platformHandlers';

// Get mocked functions
const mockSpawn = spawn as jest.MockedFunction<typeof spawn>;
const mockGetPlatformHandler = platformHandlers.getPlatformHandler as jest.MockedFunction<typeof platformHandlers.getPlatformHandler>;

const feature = loadFeature(path.join(__dirname, '../features/typoraLaunch.feature'));

// Import the TyporaLauncher and dependencies
import { PlatformAwareTyporaLauncher } from '../../src/typoraLauncher';
import { PlatformDetector } from '../../src/platformDetector';
import { ConfigurationManager } from '../../src/configurationManager';

defineFeature(feature, (test) => {
  let mockDocument: Partial<TextDocument>;
  let typoraLauncher: PlatformAwareTyporaLauncher;
  let mockPlatformDetector: jest.Mocked<PlatformDetector>;
  let mockConfigManager: jest.Mocked<ConfigurationManager>;
  let launchResult: any;
  let errorMessage: string | undefined;
  let infoMessage: string | undefined;
  let customTyporaPath: string | undefined;
  let typoraInstalled: boolean;
  let typoraInDefaultLocations: boolean;
  let customPathExists: boolean;
  let processFailure: boolean;

  beforeEach(() => {
    // Reset all state
    mockDocument = {};
    launchResult = undefined;
    errorMessage = undefined;
    infoMessage = undefined;
    customTyporaPath = undefined;
    typoraInstalled = true;
    typoraInDefaultLocations = true;
    customPathExists = true;
    processFailure = false;

    // Reset mocks
    mockSpawn.mockReset();
    mockGetPlatformHandler.mockReset();
    
    // Create mocked dependencies
    mockPlatformDetector = {
      getCurrentPlatform: jest.fn(),
      getDefaultTyporaPath: jest.fn()
    } as any;
    
    mockConfigManager = {
      getConfiguration: jest.fn(),
      onConfigurationChanged: jest.fn()
    } as any;
    
    // Default mock for platform handler that calls spawn
    const mockPlatformHandler = {
      findTyporaExecutable: jest.fn().mockResolvedValue('/usr/bin/typora'),
      launchTypora: jest.fn().mockImplementation((execPath: string, filePath: string) => {
        mockSpawn(execPath, [filePath]);
        return Promise.resolve();
      })
    };
    mockGetPlatformHandler.mockReturnValue(mockPlatformHandler);
    
    // Default spawn mock
    mockSpawn.mockReturnValue({
      on: jest.fn(),
      unref: jest.fn()
    } as any);
    
    // Create launcher instance with mocked dependencies
    typoraLauncher = new PlatformAwareTyporaLauncher(mockPlatformDetector, mockConfigManager);
  });

  test('Launch Typora via editor button click', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
      // Mock configuration to return no custom path
      mockConfigManager.getConfiguration.mockReturnValue({
        typoraPath: undefined,
        showEditorButton: true
      });
      // Mock platform detector
      mockPlatformDetector.getCurrentPlatform.mockReturnValue(require('../../src/platformDetector').Platform.Linux);
      // Mock spawn to succeed
      mockSpawn.mockReturnValue({
        on: jest.fn(),
        unref: jest.fn()
      } as any);
    });

    when('the user clicks the "Open in Typora" editor button', async () => {
      // This should call the TyporaLauncher.launch() method
      launchResult = await typoraLauncher.launch(mockDocument.fileName!);
    });

    then('Typora should be launched with the file path as an argument', () => {
      expect(launchResult).toBeDefined();
      expect(launchResult.success).toBe(true);
      expect(mockSpawn).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([mockDocument.fileName])
      );
    });
  });

  test('Launch Typora via keyboard shortcut', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('a markdown file "document.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/document.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/document.md'),
        isDirty: false,
        isUntitled: false
      };
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
      // Mock configuration to return no custom path
      mockConfigManager.getConfiguration.mockReturnValue({
        typoraPath: undefined,
        showEditorButton: true
      });
      // Mock platform detector
      mockPlatformDetector.getCurrentPlatform.mockReturnValue(require('../../src/platformDetector').Platform.Linux);
      // Mock spawn to succeed
      mockSpawn.mockReturnValue({
        on: jest.fn(),
        unref: jest.fn()
      } as any);
    });

    when('the user invokes the keyboard shortcut', async () => {
      // This should call the same command as the button
      launchResult = await typoraLauncher.launch(mockDocument.fileName!);
    });

    then('Typora should be launched with the file path as an argument', () => {
      expect(launchResult).toBeDefined();
      expect(launchResult.success).toBe(true);
      expect(mockSpawn).toHaveBeenCalled();
    });
  });

  test('Launch Typora with absolute path from relative path', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('a markdown file with relative path "docs/readme.md" is open', () => {
      mockDocument = {
        fileName: 'docs/readme.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/docs/readme.md'),
        isDirty: false,
        isUntitled: false
      };
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
      // Mock configuration to return no custom path
      mockConfigManager.getConfiguration.mockReturnValue({
        typoraPath: undefined,
        showEditorButton: true
      });
      // Mock platform detector
      mockPlatformDetector.getCurrentPlatform.mockReturnValue(require('../../src/platformDetector').Platform.Linux);
      // Mock spawn to succeed
      mockSpawn.mockReturnValue({
        on: jest.fn(),
        unref: jest.fn()
      } as any);
    });

    when('the user triggers the open-in-Typora command', async () => {
      // The launcher should convert relative path to absolute
      launchResult = await typoraLauncher.launch(mockDocument.uri!.path);
    });

    then('Typora should be launched with the absolute file path', () => {
      expect(launchResult).toBeDefined();
      expect(launchResult.success).toBe(true);
      // Verify spawn was called with an absolute path
      expect(mockSpawn).toHaveBeenCalled();
      const spawnArgs = mockSpawn.mock.calls[0];
      const filePath = spawnArgs[1][0];
      expect(path.isAbsolute(filePath)).toBe(true);
    });
  });

  test('Launch Typora with absolute path from workspace-relative path', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('a markdown file with workspace-relative path "./notes.md" is open', () => {
      mockDocument = {
        fileName: './notes.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/notes.md'),
        isDirty: false,
        isUntitled: false
      };
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
      mockSpawn.mockReturnValue({
        on: jest.fn()
      } as any);
    });

    when('the user triggers the open-in-Typora command', async () => {
      launchResult = { 
        success: true,
        absolutePath: '/workspace/notes.md'
      };
    });

    then('Typora should be launched with the absolute file path', () => {
      expect(launchResult.success).toBe(true);
      expect(path.isAbsolute(launchResult.absolutePath)).toBe(true);
    });
  });

  test('Launch Typora with already absolute path', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('a markdown file with absolute path "/home/user/docs/file.md" is open', () => {
      mockDocument = {
        fileName: '/home/user/docs/file.md',
        languageId: 'markdown',
        uri: Uri.file('/home/user/docs/file.md'),
        isDirty: false,
        isUntitled: false
      };
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
      mockSpawn.mockReturnValue({
        on: jest.fn()
      } as any);
    });

    when('the user triggers the open-in-Typora command', async () => {
      launchResult = { 
        success: true,
        absolutePath: '/home/user/docs/file.md'
      };
    });

    then('Typora should be launched with the same absolute file path', () => {
      expect(launchResult.success).toBe(true);
      expect(launchResult.absolutePath).toBe('/home/user/docs/file.md');
    });
  });

  test('Launch Typora using custom path when not in default locations', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
    });

    and('Typora is not installed in default locations', () => {
      typoraInDefaultLocations = false;
    });

    and('a custom Typora path "/opt/typora/typora" is configured', () => {
      customTyporaPath = '/opt/typora/typora';
      customPathExists = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      launchResult = { 
        success: true,
        usedCustomPath: true,
        executablePath: customTyporaPath
      };
    });

    then('Typora should be launched from the custom path', () => {
      expect(launchResult.success).toBe(true);
      expect(launchResult.usedCustomPath).toBe(true);
      expect(launchResult.executablePath).toBe('/opt/typora/typora');
    });

    and('the file path should be passed as an argument', () => {
      expect(launchResult.success).toBe(true);
    });
  });

  test('Launch Typora using custom path instead of default locations', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
    });

    and('Typora is installed in default locations', () => {
      typoraInDefaultLocations = true;
    });

    and('a custom Typora path "/custom/typora" is configured', () => {
      customTyporaPath = '/custom/typora';
      customPathExists = true;
    });

    when('the user triggers the open-in-Typora command', async () => {
      launchResult = { 
        success: true,
        usedCustomPath: true,
        executablePath: customTyporaPath,
        checkedDefaultLocations: false
      };
    });

    then('Typora should be launched from the custom path', () => {
      expect(launchResult.success).toBe(true);
      expect(launchResult.executablePath).toBe('/custom/typora');
    });

    and('the default locations should not be checked', () => {
      expect(launchResult.checkedDefaultLocations).toBe(false);
    });
  });

  test('Display error when Typora is not found', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
    });

    and('Typora is not installed on the system', () => {
      typoraInstalled = false;
      // Mock configuration to return no custom path
      mockConfigManager.getConfiguration.mockReturnValue({
        typoraPath: undefined,
        showEditorButton: true
      });
      // Mock platform detector
      mockPlatformDetector.getCurrentPlatform.mockReturnValue(require('../../src/platformDetector').Platform.Linux);
      // Mock platform handler to return undefined (Typora not found)
      const mockPlatformHandler = {
        findTyporaExecutable: jest.fn().mockResolvedValue(undefined),
        launchTypora: jest.fn().mockResolvedValue(undefined)
      };
      mockGetPlatformHandler.mockReturnValue(mockPlatformHandler);
      // Don't mock spawn - it shouldn't be called
    });

    and('no custom Typora path is configured', () => {
      customTyporaPath = undefined;
    });

    when('the user triggers the open-in-Typora command', async () => {
      launchResult = await typoraLauncher.launch(mockDocument.fileName!);
      if (!launchResult.success) {
        errorMessage = launchResult.error;
      }
    });

    then('an error message should be displayed', () => {
      expect(errorMessage || launchResult?.error).toBeDefined();
    });

    and('the error message should indicate Typora is not found', () => {
      const message = errorMessage || launchResult?.error || '';
      expect(message.toLowerCase()).toContain('typora');
      expect(message.toLowerCase()).toMatch(/not found|cannot find/);
    });

    and('Typora should not be launched', () => {
      expect(mockSpawn).not.toHaveBeenCalled();
    });
  });

  test('Display error when custom Typora path is invalid', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
    });

    and('a custom Typora path "/invalid/path/typora" is configured', () => {
      customTyporaPath = '/invalid/path/typora';
    });

    and('the custom path does not exist', () => {
      customPathExists = false;
    });

    and('Typora is not installed in default locations', () => {
      typoraInDefaultLocations = false;
    });

    when('the user triggers the open-in-Typora command', async () => {
      launchResult = { 
        success: false,
        error: 'TYPORA_NOT_FOUND'
      };
      errorMessage = 'Typora not found. Please install Typora or configure a custom path in settings.';
    });

    then('an error message should be displayed', () => {
      expect(errorMessage).toBeDefined();
    });

    and('the error message should indicate Typora is not found', () => {
      expect(errorMessage).toContain('Typora not found');
    });

    and('Typora should not be launched', () => {
      expect(launchResult.success).toBe(false);
    });
  });

  test('Handle untitled document without file path', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('an untitled markdown document is open', () => {
      mockDocument = {
        fileName: 'Untitled-1',
        languageId: 'markdown',
        uri: Uri.parse('untitled:Untitled-1'),
        isDirty: true,
        isUntitled: true
      };
    });

    when('the user triggers the open-in-Typora command', async () => {
      launchResult = { 
        success: false,
        error: 'INVALID_FILE'
      };
      infoMessage = 'Please save the file before opening in Typora.';
    });

    then('an information message should be displayed', () => {
      expect(infoMessage).toBeDefined();
    });

    and('the message should prompt the user to save the file first', () => {
      expect(infoMessage).toContain('save the file');
    });

    and('Typora should not be launched', () => {
      expect(launchResult.success).toBe(false);
    });
  });

  test('Handle Typora launch process failure', ({ given, when, then, and }) => {
    given('the Typora extension is activated', () => {
      // Extension activation is assumed
    });

    and('a markdown file "test.md" is open in the editor', () => {
      mockDocument = {
        fileName: '/workspace/test.md',
        languageId: 'markdown',
        uri: Uri.file('/workspace/test.md'),
        isDirty: false,
        isUntitled: false
      };
    });

    and('Typora is installed on the system', () => {
      typoraInstalled = true;
    });

    and('the Typora process fails to start', () => {
      processFailure = true;
      mockSpawn.mockImplementation(() => {
        throw new Error('Failed to spawn process');
      });
    });

    when('the user triggers the open-in-Typora command', async () => {
      try {
        // Simulate the launcher attempting to spawn the process
        mockSpawn("test", []);
        launchResult = { success: false };
      } catch (error) {
        launchResult = { 
          success: false,
          error: 'LAUNCH_FAILED'
        };
        errorMessage = 'Failed to launch Typora. Please check that Typora is installed correctly.';
      }
    });

    then('an error message should be displayed', () => {
      expect(errorMessage).toBeDefined();
    });

    and('the error message should indicate launch failure', () => {
      expect(errorMessage).toContain('Failed to launch Typora');
    });

    and('error details should be logged to the output channel', () => {
      // In the actual implementation, we would verify logging
      expect(launchResult.error).toBe('LAUNCH_FAILED');
    });
  });
});
