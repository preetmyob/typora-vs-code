import * as os from 'os';
import * as path from 'path';
import { PlatformPaths } from './platformHandlers';

export enum Platform {
  Windows = 'Windows',
  MacOS = 'MacOS',
  Linux = 'Linux'
}

export class PlatformDetector {
  getCurrentPlatform(): Platform {
    const platform = process.platform;
    
    switch (platform) {
      case 'win32':
        return Platform.Windows;
      case 'darwin':
        return Platform.MacOS;
      case 'linux':
        return Platform.Linux;
      default:
        return Platform.Linux; // Default fallback
    }
  }

  getDefaultTyporaPath(platform: Platform): string[] {
    switch (platform) {
      case Platform.Windows:
        return PlatformPaths.getWindowsPaths();
      case Platform.MacOS:
        return PlatformPaths.getMacOSPaths();
      case Platform.Linux:
        return PlatformPaths.getLinuxPaths();
      default:
        return [];
    }
  }
}
