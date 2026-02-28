import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';
import { PlatformDetector, Platform } from '../../src/platformDetector';

const feature = loadFeature(path.join(__dirname, '../features/platformDetection.feature'));

defineFeature(feature, (test) => {
  let detector: PlatformDetector;
  let mockPlatform: string;
  let detectedPlatform: Platform;
  let launchCommands: string[];

  beforeEach(() => {
    detector = new PlatformDetector();
  });

  test('Windows platform is detected', ({ given, when, then }) => {
    given('the process platform is "win32"', () => {
      mockPlatform = 'win32';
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

  test('Windows launch commands are provided', ({ given, when, then, and }) => {
    given('the platform is "Windows"', () => {
      detectedPlatform = Platform.Windows;
    });

    when('the platform detector gets Typora launch commands', () => {
      launchCommands = detector.getTyporaLaunchCommands(detectedPlatform);
    });

    then('the commands should include "start"', () => {
      expect(launchCommands).toContain('start');
    });

    and('the commands should include "typora"', () => {
      expect(launchCommands).toContain('typora');
    });
  });

  test('macOS launch commands are provided', ({ given, when, then, and }) => {
    given('the platform is "MacOS"', () => {
      detectedPlatform = Platform.MacOS;
    });

    when('the platform detector gets Typora launch commands', () => {
      launchCommands = detector.getTyporaLaunchCommands(detectedPlatform);
    });

    then('the commands should include "open -a typora"', () => {
      expect(launchCommands).toContain('open -a typora');
    });

    and('the commands should include "open"', () => {
      expect(launchCommands).toContain('open');
    });
  });

  test('Linux launch commands are provided', ({ given, when, then }) => {
    given('the platform is "Linux"', () => {
      detectedPlatform = Platform.Linux;
    });

    when('the platform detector gets Typora launch commands', () => {
      launchCommands = detector.getTyporaLaunchCommands(detectedPlatform);
    });

    then('the commands should include "typora"', () => {
      expect(launchCommands).toContain('typora');
    });
  });
});
