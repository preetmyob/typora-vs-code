/**
 * Typora Mock Manager
 * 
 * This class mocks Typora process launching for integration tests.
 * Uses a wrapper approach since child_process.spawn cannot be stubbed directly in VS Code.
 * 
 * Requirements: 11.1, 11.2
 */

import { EventEmitter } from 'events';
import { ChildProcess, SpawnOptions } from 'child_process';

// Constants
const DEFAULT_MOCK_PID_MAX = 10000;
const SUCCESS_EXIT_CODE = 0;

export interface LaunchAttempt {
  command: string;
  args: string[];
  timestamp: number;
}

/**
 * Type for the original spawn function
 */
type SpawnFunction = (
  command: string,
  args?: readonly string[],
  options?: SpawnOptions
) => ChildProcess;

/**
 * Mock manager for Typora process launching
 */
export class TyporaMockManager {
  public launchHistory: LaunchAttempt[] = [];
  public failureError: Error | null = null;
  private mockInstalled: boolean = false;
  private originalSpawn: SpawnFunction | null = null;

  /**
   * Install mock for child_process.spawn
   * Intercepts spawn calls and records them without launching actual processes
   */
  installMock(): void {
    // If already installed, don't install again (handle duplicate installations)
    if (this.mockInstalled) {
      return;
    }

    // Store reference to original spawn
    const childProcess = require('child_process');
    this.originalSpawn = childProcess.spawn;

    // Replace spawn with our mock implementation
    childProcess.spawn = this.createMockSpawn();

    this.mockInstalled = true;
  }

  /**
   * Create the mock spawn function
   * @returns Mock spawn function that intercepts process launches
   */
  private createMockSpawn(): SpawnFunction {
    return (command: string, args?: readonly string[], _options?: SpawnOptions): ChildProcess => {
      // Only record Typora-related launches (open command on macOS, or typora/Typora in command)
      const isTyporaLaunch = this.isTyporaRelatedLaunch(command, args);
      
      if (isTyporaLaunch) {
        // Record the launch attempt
        this.recordLaunchAttempt(command, args);
      }

      // Create and configure mock process
      const mockProcess = this.createMockProcess();

      // Schedule process lifecycle events
      this.scheduleMockProcessEvents(mockProcess);

      return mockProcess as ChildProcess;
    };
  }

  /**
   * Check if a spawn call is related to Typora
   * @param command - Command being executed
   * @param args - Arguments passed to the command
   * @returns True if this is a Typora-related launch
   */
  private isTyporaRelatedLaunch(command: string, args?: readonly string[]): boolean {
    // Check if command contains 'typora' (case-insensitive)
    if (command.toLowerCase().includes('typora')) {
      return true;
    }
    
    // Check if this is the macOS 'open' command with Typora.app
    if (command === 'open' && args) {
      return args.some(arg => arg.includes('Typora.app'));
    }
    
    // Check if any argument contains 'typora'
    if (args) {
      return args.some(arg => arg.toLowerCase().includes('typora'));
    }
    
    return false;
  }

  /**
   * Record a launch attempt in the history
   * @param command - Command being executed
   * @param args - Arguments passed to the command
   */
  private recordLaunchAttempt(command: string, args?: readonly string[]): void {
    this.launchHistory.push({
      command,
      args: args ? [...args] : [],
      timestamp: Date.now()
    });
  }

  /**
   * Create a mock process object with all required properties
   * @returns Mock process object
   */
  private createMockProcess(): EventEmitter & {
    stdout: EventEmitter;
    stderr: EventEmitter;
    stdin: EventEmitter;
    pid: number;
    kill: () => boolean;
    killed: boolean;
    unref: () => void;
  } {
    const mockProcess = new EventEmitter() as any;
    mockProcess.stdout = new EventEmitter();
    mockProcess.stderr = new EventEmitter();
    mockProcess.stdin = new EventEmitter();
    mockProcess.pid = Math.floor(Math.random() * (DEFAULT_MOCK_PID_MAX - 1)) + 1;
    mockProcess.kill = () => true;
    mockProcess.killed = false;
    mockProcess.unref = () => {}; // Add unref method

    // Add a default error handler to prevent uncaught errors
    mockProcess.on('error', () => {
      // Error is handled by the listener
    });

    return mockProcess;
  }

  /**
   * Schedule mock process lifecycle events (exit or error)
   * @param mockProcess - Mock process to schedule events for
   */
  private scheduleMockProcessEvents(mockProcess: EventEmitter): void {
    if (this.failureError) {
      // Emit error event asynchronously
      process.nextTick(() => {
        mockProcess.emit('error', this.failureError);
      });
    } else {
      // Emit successful exit asynchronously
      process.nextTick(() => {
        mockProcess.emit('exit', SUCCESS_EXIT_CODE, null);
      });
    }
  }

  /**
   * Verify Typora was launched with correct arguments
   * @param expectedPath - Expected file path in arguments
   * @param expectedArgs - Expected arguments array
   * @returns true if a launch attempt matches the expected parameters
   */
  verifyLaunch(expectedPath: string, expectedArgs: string[]): boolean {
    return this.launchHistory.some(attempt => 
      this.attemptMatchesExpectations(attempt, expectedPath, expectedArgs)
    );
  }

  /**
   * Check if a launch attempt matches expected parameters
   * @param attempt - Launch attempt to check
   * @param expectedPath - Expected file path
   * @param expectedArgs - Expected arguments
   * @returns true if the attempt matches expectations
   */
  private attemptMatchesExpectations(
    attempt: LaunchAttempt,
    expectedPath: string,
    expectedArgs: string[]
  ): boolean {
    const hasPath = this.argsContainPath(attempt.args, expectedPath);
    const hasAllArgs = this.argsContainAll(attempt.args, expectedArgs);
    return hasPath && hasAllArgs;
  }

  /**
   * Check if arguments contain the expected path
   * @param args - Arguments to search
   * @param expectedPath - Path to find
   * @returns true if path is found in arguments
   */
  private argsContainPath(args: string[], expectedPath: string): boolean {
    return args.some(arg => arg.includes(expectedPath));
  }

  /**
   * Check if arguments contain all expected values
   * @param args - Arguments to search
   * @param expectedArgs - Expected values to find
   * @returns true if all expected values are found
   */
  private argsContainAll(args: string[], expectedArgs: string[]): boolean {
    return expectedArgs.every(expectedArg => 
      args.some(arg => arg.includes(expectedArg))
    );
  }

  /**
   * Get all launch attempts
   * @returns Array of all recorded launch attempts
   */
  getLaunchHistory(): LaunchAttempt[] {
    return [...this.launchHistory];
  }

  /**
   * Reset mock state
   * Clears launch history and restores original child_process.spawn
   */
  reset(): void {
    this.restoreOriginalSpawn();
    this.clearState();
  }

  /**
   * Restore the original spawn function
   */
  private restoreOriginalSpawn(): void {
    if (this.mockInstalled && this.originalSpawn) {
      const childProcess = require('child_process');
      childProcess.spawn = this.originalSpawn;
      this.originalSpawn = null;
      this.mockInstalled = false;
    }
  }

  /**
   * Clear internal state (history and failure configuration)
   */
  private clearState(): void {
    this.launchHistory = [];
    this.failureError = null;
  }

  /**
   * Simulate launch failure
   * Configures the mock to emit an error event when spawn is called
   * @param error - Error to emit when spawn is called
   */
  simulateFailure(error: Error): void {
    this.failureError = error;
  }
}
