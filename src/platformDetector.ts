export enum Platform {
  Windows = 'Windows',
  MacOS = 'MacOS',
  Linux = 'Linux'
}

/**
 * Detects the current platform and provides OS-specific launch commands for Typora
 * Based on official documentation: https://support.typora.io/Use-Typora-From-Shell-or-cmd/
 */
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

  /**
   * Gets the OS-specific command to launch Typora
   * Returns an array of commands to try in order (primary, then fallbacks)
   */
  getTyporaLaunchCommands(platform: Platform): string[] {
    switch (platform) {
      case Platform.Windows:
        // Windows: use 'start' (file association) or 'typora' (if in PATH)
        return ['start', 'typora'];
      case Platform.MacOS:
        // macOS: use 'open -a typora' (recommended) or 'open' (default editor)
        return ['open -a typora', 'open'];
      case Platform.Linux:
        // Linux: use 'typora' command (assumes it's in PATH)
        return ['typora'];
      default:
        return [];
    }
  }
}
