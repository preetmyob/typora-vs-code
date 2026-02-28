import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { spawn } from 'child_process';
import { Platform } from './platformDetector';

export interface PlatformHandler {
  findTyporaExecutable(customPath?: string): Promise<string | undefined>;
  launchTypora(executablePath: string, filePath: string): Promise<void>;
}

/**
 * Centralized platform-specific default Typora installation paths
 */
export class PlatformPaths {
  static getWindowsPaths(): string[] {
    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    return [
      'C:\\Program Files\\Typora\\Typora.exe',
      path.join(localAppData, 'Programs', 'Typora', 'Typora.exe')
    ];
  }

  static getMacOSPaths(): string[] {
    return ['/Applications/Typora.app'];
  }

  static getLinuxPaths(): string[] {
    return [
      '/usr/bin/typora',
      '/usr/local/bin/typora',
      path.join(os.homedir(), '.local', 'bin', 'typora')
    ];
  }
}

/**
 * Base class for platform handlers that provides common functionality
 */
abstract class BasePlatformHandler implements PlatformHandler {
  protected abstract readonly defaultPaths: string[];

  async findTyporaExecutable(customPath?: string): Promise<string | undefined> {
    // Check custom path first if provided
    if (customPath && await this.fileExists(customPath)) {
      return customPath;
    }

    // Check default paths
    for (const defaultPath of this.defaultPaths) {
      if (await this.fileExists(defaultPath)) {
        return defaultPath;
      }
    }

    return undefined;
  }

  abstract launchTypora(executablePath: string, filePath: string): Promise<void>;

  protected async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.promises.access(filePath, fs.constants.F_OK);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Standard spawn logic for direct executable launch (Windows, Linux)
   */
  protected spawnProcess(executablePath: string, args: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      const child = spawn(executablePath, args, {
        detached: true,
        stdio: 'ignore'
      });

      child.on('error', (error) => {
        reject(error);
      });

      child.unref();
      resolve();
    });
  }
}

export class WindowsPlatformHandler extends BasePlatformHandler {
  protected readonly defaultPaths: string[];

  constructor() {
    super();
    this.defaultPaths = PlatformPaths.getWindowsPaths();
  }

  async launchTypora(executablePath: string, filePath: string): Promise<void> {
    return this.spawnProcess(executablePath, [filePath]);
  }
}

export class MacOSPlatformHandler extends BasePlatformHandler {
  protected readonly defaultPaths: string[];

  constructor() {
    super();
    this.defaultPaths = PlatformPaths.getMacOSPaths();
  }

  async launchTypora(executablePath: string, filePath: string): Promise<void> {
    // On macOS, use 'open' command to launch .app bundles
    return this.spawnProcess('open', ['-a', executablePath, filePath]);
  }
}

export class LinuxPlatformHandler extends BasePlatformHandler {
  protected readonly defaultPaths: string[];

  constructor() {
    super();
    this.defaultPaths = PlatformPaths.getLinuxPaths();
  }

  async launchTypora(executablePath: string, filePath: string): Promise<void> {
    return this.spawnProcess(executablePath, [filePath]);
  }
}

// Factory function to get the appropriate platform handler
export function getPlatformHandler(platform: Platform): PlatformHandler {
  switch (platform) {
    case Platform.Windows:
      return new WindowsPlatformHandler();
    case Platform.MacOS:
      return new MacOSPlatformHandler();
    case Platform.Linux:
      return new LinuxPlatformHandler();
    default:
      return new LinuxPlatformHandler(); // Default fallback
  }
}
