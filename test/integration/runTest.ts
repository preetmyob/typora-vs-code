/**
 * Integration Test Runner Index
 * 
 * Entry point for @vscode/test-electron to run integration tests.
 * This file is executed within the VS Code extension host environment.
 * 
 * Note: We use Jest with jest-cucumber for BDD-style tests, not Mocha.
 */

export async function run(): Promise<void> {
  // Dynamically import Jest
  const jest = await import('jest');
  
  // Configure Jest to run integration tests
  const config = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    roots: ['<rootDir>/out/test/integration'],
    testMatch: ['**/step-definitions/**/*.steps.js'],
    moduleFileExtensions: ['js', 'json', 'node'],
    verbose: true,
    testTimeout: 30000,
    bail: true, // Stop on first failure
    colors: true
  };

  try {
    // Run Jest programmatically
    const { results } = await jest.runCLI(
      {
        config: JSON.stringify(config),
        runInBand: true,
        _: [],
        $0: ''
      } as any,
      [process.cwd()]
    );

    // Check for failures
    if (results.numFailedTests > 0 || results.numFailedTestSuites > 0) {
      throw new Error(
        `Tests failed: ${results.numFailedTests} test(s) in ${results.numFailedTestSuites} suite(s)`
      );
    }
  } catch (error) {
    console.error('Test execution error:', error);
    throw error;
  }
}
