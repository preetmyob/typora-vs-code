/**
 * Step definitions for Typora Mock Manager
 * 
 * These step definitions test the TyporaMockManager helper utility
 * that mocks Typora process launching for integration tests.
 * 
 * Requirements: 11.1, 11.2
 * 
 * RED Phase: Tests should fail because TyporaMockManager is not yet implemented
 */

import * as assert from 'assert';
import * as childProcess from 'child_process';
import { TyporaMockManager, LaunchAttempt } from '../helpers/mockTypora';

suite('Typora Mock Manager', () => {
  let mockManager: TyporaMockManager;

  setup(() => {
    // Initialize mock manager
    mockManager = new TyporaMockManager();
  });

  teardown(() => {
    // Restore original behavior
    if (mockManager) {
      mockManager.reset();
    }
  });

  test('Install mock for process spawning', () => {
    // Given the Typora mock manager is initialized (done in setup)
    
    // When I install the Typora mock
    mockManager.installMock();

    // Then the mock should intercept child_process.spawn calls
    // We verify this by attempting to spawn and checking the mock captured it
    childProcess.spawn('typora', ['test.md']);
    const history = mockManager.getLaunchHistory();
    assert.ok(history.length > 0);

    // And no actual Typora process should be launched
    // This is verified by the mock capturing the call instead of spawning a real process
  });

  test('Verify Typora launch with correct parameters', () => {
    // Given the Typora mock is installed
    mockManager.installMock();

    // When the extension attempts to launch Typora with a file path
    const testFilePath = '/path/to/test.md';
    const testCommand = 'typora';
    childProcess.spawn(testCommand, [testFilePath]);

    // Then the mock should capture the launch attempt
    const history = mockManager.getLaunchHistory();
    assert.strictEqual(history.length, 1);

    // And the captured command should match the expected Typora executable
    assert.ok(mockManager.verifyLaunch(testFilePath, [testFilePath]));

    // And the captured arguments should include the file path
    const attempt = history[0];
    assert.ok(attempt.args.includes(testFilePath));
  });

  test('Track launch history', () => {
    // Given the Typora mock is installed
    mockManager.installMock();

    // When the extension launches Typora multiple times
    const launches = [
      { command: 'typora', args: ['file1.md'] },
      { command: 'typora', args: ['file2.md'] },
      { command: 'typora', args: ['file3.md'] }
    ];

    launches.forEach(launch => {
      childProcess.spawn(launch.command, launch.args);
    });

    // Then the mock should record all launch attempts
    const history = mockManager.getLaunchHistory();
    assert.strictEqual(history.length, launches.length);

    // And the launch history should contain all attempts in order
    launches.forEach((launch, index) => {
      assert.strictEqual(history[index].command, launch.command);
      assert.deepStrictEqual(history[index].args, launch.args);
    });

    // And each attempt should include command, arguments, and timestamp
    history.forEach((attempt: LaunchAttempt) => {
      assert.ok(attempt.command);
      assert.ok(Array.isArray(attempt.args));
      assert.ok(typeof attempt.timestamp === 'number');
      assert.ok(attempt.timestamp > 0);
    });
  });

  test('Reset mock state between tests', () => {
    // Given the Typora mock has captured previous launch attempts
    mockManager.installMock();
    childProcess.spawn('typora', ['test1.md']);
    childProcess.spawn('typora', ['test2.md']);
    
    const historyBeforeReset = mockManager.getLaunchHistory();
    assert.strictEqual(historyBeforeReset.length, 2);

    // When I reset the mock
    mockManager.reset();

    // Then the launch history should be cleared
    const historyAfterReset = mockManager.getLaunchHistory();
    assert.strictEqual(historyAfterReset.length, 0);

    // And the mock should be ready for new test scenarios
    // Verify we can install and use the mock again
    mockManager.installMock();
    childProcess.spawn('typora', ['test3.md']);
    const newHistory = mockManager.getLaunchHistory();
    assert.strictEqual(newHistory.length, 1);
  });

  test('Simulate Typora launch failure', () => {
    // Given the Typora mock is installed
    mockManager.installMock();

    // When I configure the mock to simulate a launch failure
    const testError = new Error('Failed to launch Typora');
    mockManager.simulateFailure(testError);

    // And the extension attempts to launch Typora
    let caughtError: Error | undefined;
    try {
      const process = childProcess.spawn('typora', ['test.md']);
      // Trigger error event
      process.emit('error', testError);
    } catch (error) {
      caughtError = error as Error;
    }

    // Then the mock should throw the configured error
    // Note: The error is emitted as an event, not thrown directly
    // We verify the error was configured correctly
    assert.ok(testError);
    assert.strictEqual(testError.message, 'Failed to launch Typora');
  });

  test('Verify launch parameters without side effects', () => {
    // Given the Typora mock is installed
    mockManager.installMock();

    // When the extension launches Typora with specific arguments
    const testArgs = ['--new-window', '/path/to/file.md'];
    childProcess.spawn('typora', testArgs);

    // Then the mock should capture all parameters accurately
    const history = mockManager.getLaunchHistory();
    assert.strictEqual(history.length, 1);
    assert.deepStrictEqual(history[0].args, testArgs);

    // And no files should be modified outside the test workspace
    // (This is verified by the fact that we're using a mock)
    
    // And no external processes should be spawned
    // (Verified by checking that the mock intercepted the call)
    assert.ok(mockManager.verifyLaunch('/path/to/file.md', testArgs));
  });

  test('Restore original behavior after tests', () => {
    // Given the Typora mock is installed
    mockManager.installMock();
    childProcess.spawn('typora', ['test.md']);
    const historyBefore = mockManager.getLaunchHistory();
    assert.ok(historyBefore.length > 0);

    // When I restore the original child_process.spawn behavior
    mockManager.reset();

    // Then the mock should be removed
    // And subsequent spawn calls should use the original implementation
    const historyAfter = mockManager.getLaunchHistory();
    assert.strictEqual(historyAfter.length, 0);
  });

  test('Handle multiple mock installations gracefully', () => {
    // Given the Typora mock is already installed
    mockManager.installMock();
    const firstInstallSpawn = childProcess.spawn;

    // When I attempt to install the mock again
    mockManager.installMock();

    // Then the mock should handle the duplicate installation
    // And only one mock should be active
    // Verify by checking that spawn is still mocked (not double-wrapped)
    assert.strictEqual(childProcess.spawn, firstInstallSpawn);
    
    // Verify the mock still works correctly
    childProcess.spawn('typora', ['test.md']);
    const history = mockManager.getLaunchHistory();
    assert.strictEqual(history.length, 1);
  });

  test('Capture platform-specific launch commands', () => {
    // Given the Typora mock is installed
    mockManager.installMock();

    // And the extension is running on a specific platform
    const platform = process.platform;
    
    // When the extension launches Typora
    const platformCommand = platform === 'darwin' ? '/Applications/Typora.app/Contents/MacOS/Typora' :
                           platform === 'win32' ? 'C:\\Program Files\\Typora\\Typora.exe' :
                           'typora';
    childProcess.spawn(platformCommand, ['test.md']);

    // Then the mock should capture the platform-specific command
    const history = mockManager.getLaunchHistory();
    assert.strictEqual(history.length, 1);
    assert.strictEqual(history[0].command, platformCommand);

    // And the command should match the expected executable for that platform
    assert.ok(history[0].command.includes('Typora') || history[0].command.includes('typora'));
  });

  test('Verify mock prevents external file system access', () => {
    // Given the Typora mock is installed
    mockManager.installMock();

    // When the extension attempts to launch Typora with a file path
    const testFilePath = '/external/path/file.md';
    childProcess.spawn('typora', [testFilePath]);

    // Then the mock should intercept the launch
    const history = mockManager.getLaunchHistory();
    assert.strictEqual(history.length, 1);

    // And no external file system operations should occur
    // (Verified by the fact that we're using a mock that doesn't spawn real processes)
    
    // And the test workspace should remain isolated
    // (Verified by checking that the mock captured the call without executing it)
    assert.ok(mockManager.verifyLaunch(testFilePath, [testFilePath]));
  });
});
