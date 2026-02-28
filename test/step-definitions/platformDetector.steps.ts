import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import { PlatformDetector, Platform } from '../../src/platformDetector';

const feature = loadFeature(path.join(__dirname, '../features/platformDetection.feature'));

defineFeature(feature, (test) => {
  let detector: PlatformDetector;
  let mockPlatform: string;
  let detectedPlatform: Platform;
  let defaultPaths: string[];
  let platformHandler: any;
  let foundExecutablePath: string | undefined;
  let launchSuccess: boolean;

  beforeEach(() => {
    detector = new PlatformDetector();
    jest.clearAllMocks();
  });

  test('Windows platform is detected', ({ given, when, then }) => {
    given('the process platform is "win32"', () => {
      mockPlatform = 'win32';
      // Mock process.platform
      Object.defineProperty(process, 'platform', {
        value: mockPlatform,
        configurable: true
      });
    });

    when('the platform detector gets the current platform', () => {
      detectedPlatform = detector.getCurrentPlatform();
    });

    then('the platform should be "Windows"', () => {
      expect(detectedPlatform).toBe(Platform.Windows);
    });
  });

  test('macOS platform is detected', ({ given, when, then }) => {
    given('the process platform is "darwin"', () => {
      mockPlatform = 'darwin';
      Object.defineProperty(process, 'platform', {
        value: mockPlatform,
        configurable: true
      });
    });

    when('the platform detector gets the current platform', () => {
      detectedPlatform = detector.getCurrentPlatform();
    });

    then('the platform should be "MacOS"', () => {
      expect(detectedPlatform).toBe(Platform.MacOS);
    });
  });

  test('Linux platform is detected', ({ given, when, then }) => {
    given('the process platform is "linux"', () => {
      mockPlatform = 'linux';
      Object.defineProperty(process, 'platform', {
        value: mockPlatform,
        configurable: true
      });
    });

    when('the platform detector gets the current platform', () => {
      detectedPlatform = detector.getCurrentPlatform();
    });

    then('the platform should be "Linux"', () => {
      expect(detectedPlatform).toBe(Platform.Linux);
    });
  });

  test('Windows default paths are provided', ({ given, when, then, and }) => {
    given('the platform is "Windows"', () => {
      detectedPlatform = Platform.Windows;
    });

    when('the platform detector gets default Typora paths', () => {
      defaultPaths = detector.getDefaultTyporaPath(detectedPlatform);
    });

    then('the paths should include "C:\\\\Program Files\\\\Typora\\\\Typora.exe"', () => {
      expect(defaultPaths).toContain('C:\\Program Files\\Typora\\Typora.exe');
    });

    and('the paths should include a local app data path', () => {
      const hasLocalAppData = defaultPaths.some(p => p.includes('LOCALAPPDATA') || p.includes('Local'));
      expect(hasLocalAppData).toBe(true);
    });
  });

  test('macOS default paths are provided', ({ given, when, then }) => {
    given('the platform is "MacOS"', () => {
      detectedPlatform = Platform.MacOS;
    });

    when('the platform detector gets default Typora paths', () => {
      defaultPaths = detector.getDefaultTyporaPath(detectedPlatform);
    });

    then('the paths should include "/Applications/Typora.app"', () => {
      expect(defaultPaths).toContain('/Applications/Typora.app');
    });
  });

  test('Linux default paths are provided', ({ given, when, then, and }) => {
    given('the platform is "Linux"', () => {
      detectedPlatform = Platform.Linux;
    });

    when('the platform detector gets default Typora paths', () => {
      defaultPaths = detector.getDefaultTyporaPath(detectedPlatform);
    });

    then('the paths should include "/usr/bin/typora"', () => {
      expect(defaultPaths).toContain('/usr/bin/typora');
    });

    and('the paths should include "/usr/local/bin/typora"', () => {
      expect(defaultPaths).toContain('/usr/local/bin/typora');
    });

    and('the paths should include a home directory path', () => {
      const hasHomePath = defaultPaths.some(p => p.includes('~') || p.includes('.local'));
      expect(hasHomePath).toBe(true);
    });
  });

  test('Windows platform handler finds Typora executable in default location', ({ given, when, then, and }) => {
    given('the platform is "Windows"', () => {
      detectedPlatform = Platform.Windows;
    });

    and('a Windows platform handler', () => {
      const { WindowsPlatformHandler } = require('../../src/platformHandlers');
      platformHandler = new WindowsPlatformHandler();
    });

    and('Typora exists at "C:\\\\Program Files\\\\Typora\\\\Typora.exe"', () => {
      // Mock fs.promises.access to simulate file exists
      jest.spyOn(require('fs').promises, 'access').mockResolvedValue(undefined);
    });

    when('the handler searches for Typora executable', async () => {
      foundExecutablePath = await platformHandler.findTyporaExecutable();
    });

    then('the executable path should be "C:\\\\Program Files\\\\Typora\\\\Typora.exe"', () => {
      expect(foundExecutablePath).toBe('C:\\Program Files\\Typora\\Typora.exe');
    });
  });

  test('macOS platform handler finds Typora executable in default location', ({ given, when, then, and }) => {
    given('the platform is "MacOS"', () => {
      detectedPlatform = Platform.MacOS;
    });

    and('a macOS platform handler', () => {
      const { MacOSPlatformHandler } = require('../../src/platformHandlers');
      platformHandler = new MacOSPlatformHandler();
    });

    and('Typora exists at "/Applications/Typora.app"', () => {
      jest.spyOn(require('fs').promises, 'access').mockResolvedValue(undefined);
    });

    when('the handler searches for Typora executable', async () => {
      foundExecutablePath = await platformHandler.findTyporaExecutable();
    });

    then('the executable path should be "/Applications/Typora.app"', () => {
      expect(foundExecutablePath).toBe('/Applications/Typora.app');
    });
  });

  test('Linux platform handler finds Typora executable in default location', ({ given, when, then, and }) => {
    given('the platform is "Linux"', () => {
      detectedPlatform = Platform.Linux;
    });

    and('a Linux platform handler', () => {
      const { LinuxPlatformHandler } = require('../../src/platformHandlers');
      platformHandler = new LinuxPlatformHandler();
    });

    and('Typora exists at "/usr/bin/typora"', () => {
      jest.spyOn(require('fs').promises, 'access').mockResolvedValue(undefined);
    });

    when('the handler searches for Typora executable', async () => {
      foundExecutablePath = await platformHandler.findTyporaExecutable();
    });

    then('the executable path should be "/usr/bin/typora"', () => {
      expect(foundExecutablePath).toBe('/usr/bin/typora');
    });
  });

  test('Platform handler uses custom path when provided', ({ given, when, then, and }) => {
    given('the platform is "Linux"', () => {
      detectedPlatform = Platform.Linux;
    });

    and('a Linux platform handler', () => {
      const { LinuxPlatformHandler } = require('../../src/platformHandlers');
      platformHandler = new LinuxPlatformHandler();
    });

    and('Typora exists at "/custom/path/typora"', () => {
      jest.spyOn(require('fs').promises, 'access').mockResolvedValue(undefined);
    });

    when('the handler searches for Typora executable with custom path "/custom/path/typora"', async () => {
      foundExecutablePath = await platformHandler.findTyporaExecutable('/custom/path/typora');
    });

    then('the executable path should be "/custom/path/typora"', () => {
      expect(foundExecutablePath).toBe('/custom/path/typora');
    });
  });

  test('Platform handler returns undefined when Typora is not found', ({ given, when, then, and }) => {
    given('the platform is "Linux"', () => {
      detectedPlatform = Platform.Linux;
    });

    and('a Linux platform handler', () => {
      const { LinuxPlatformHandler } = require('../../src/platformHandlers');
      platformHandler = new LinuxPlatformHandler();
    });

    and('Typora does not exist in any default location', () => {
      jest.spyOn(require('fs').promises, 'access').mockRejectedValue(new Error('File not found'));
    });

    when('the handler searches for Typora executable', async () => {
      foundExecutablePath = await platformHandler.findTyporaExecutable();
    });

    then('the executable path should be undefined', () => {
      expect(foundExecutablePath).toBeUndefined();
    });
  });

  test('Windows platform handler launches Typora with file path', ({ given, when, then, and }) => {
    given('the platform is "Windows"', () => {
      detectedPlatform = Platform.Windows;
    });

    and('a Windows platform handler', () => {
      const { WindowsPlatformHandler } = require('../../src/platformHandlers');
      platformHandler = new WindowsPlatformHandler();
    });

    when('the handler launches Typora at "C:\\\\Program Files\\\\Typora\\\\Typora.exe" with file "C:\\\\test.md"', async () => {
      // Mock spawn
      const mockChild = {
        on: jest.fn(),
        unref: jest.fn()
      };
      jest.spyOn(require('child_process'), 'spawn').mockReturnValue(mockChild);
      
      try {
        await platformHandler.launchTypora('C:\\Program Files\\Typora\\Typora.exe', 'C:\\test.md');
        launchSuccess = true;
      } catch {
        launchSuccess = false;
      }
    });

    then('Typora should be launched successfully', () => {
      expect(launchSuccess).toBe(true);
    });
  });

  test('macOS platform handler launches Typora with file path', ({ given, when, then, and }) => {
    given('the platform is "MacOS"', () => {
      detectedPlatform = Platform.MacOS;
    });

    and('a macOS platform handler', () => {
      const { MacOSPlatformHandler } = require('../../src/platformHandlers');
      platformHandler = new MacOSPlatformHandler();
    });

    when('the handler launches Typora at "/Applications/Typora.app" with file "/test.md"', async () => {
      const mockChild = {
        on: jest.fn(),
        unref: jest.fn()
      };
      jest.spyOn(require('child_process'), 'spawn').mockReturnValue(mockChild);
      
      try {
        await platformHandler.launchTypora('/Applications/Typora.app', '/test.md');
        launchSuccess = true;
      } catch {
        launchSuccess = false;
      }
    });

    then('Typora should be launched successfully', () => {
      expect(launchSuccess).toBe(true);
    });
  });

  test('Linux platform handler launches Typora with file path', ({ given, when, then, and }) => {
    given('the platform is "Linux"', () => {
      detectedPlatform = Platform.Linux;
    });

    and('a Linux platform handler', () => {
      const { LinuxPlatformHandler } = require('../../src/platformHandlers');
      platformHandler = new LinuxPlatformHandler();
    });

    when('the handler launches Typora at "/usr/bin/typora" with file "/test.md"', async () => {
      const mockChild = {
        on: jest.fn(),
        unref: jest.fn()
      };
      jest.spyOn(require('child_process'), 'spawn').mockReturnValue(mockChild);
      
      try {
        await platformHandler.launchTypora('/usr/bin/typora', '/test.md');
        launchSuccess = true;
      } catch {
        launchSuccess = false;
      }
    });

    then('Typora should be launched successfully', () => {
      expect(launchSuccess).toBe(true);
    });
  });
});
