# Design Document: Electron Integration Testing

## Overview

This design document specifies the architecture and implementation approach for adding electron-based integration testing to the Typora Markdown Editor VS Code extension. The extension currently uses Jest with jest-cucumber for BDD-style unit tests and fast-check for property-based testing. This feature adds a complementary integration test suite that runs in an actual VS Code environment using @vscode/test-cli and @vscode/test-electron.

### Goals

- Provide integration tests that verify extension behavior in a real VS Code environment
- Test VS Code API interactions that cannot be fully mocked in unit tests
- Verify extension activation, command registration, and UI component behavior
- Enable CI/CD integration for automated testing
- Maintain separation between fast unit tests and slower integration tests

### Non-Goals

- Replace existing Jest-based unit tests (both approaches are complementary)
- Test Typora application itself (external dependency will be mocked)
- Provide end-to-end tests with real file system operations (use test workspace)
- Test performance or load characteristics

## Architecture

### Test Infrastructure Layers

The integration testing infrastructure consists of four layers:

1. **Test Runner Layer**: @vscode/test-cli orchestrates test execution
2. **VS Code Environment Layer**: @vscode/test-electron provides isolated VS Code instance
3. **Test Framework Layer**: Jest + jest-cucumber provides test structure and BDD syntax
4. **Test Suite Layer**: Integration test files organized by feature area using Gherkin

**Key Difference from Unit Tests**: Integration tests run inside an actual VS Code instance with full API access, while unit tests run in Node.js with mocked VS Code API.

### Required Dependencies

**Integration Testing Stack**:
```json
{
  "devDependencies": {
    "@vscode/test-cli": "^0.0.4",
    "@vscode/test-electron": "^2.3.8",
    "jest": "^29.7.0",
    "@types/jest": "^29.5.11",
    "ts-jest": "^29.1.1",
    "jest-cucumber": "^3.0.1",
    "@types/jest-cucumber": "^3.0.0",
    "fast-check": "^3.15.0",
    "sinon": "^17.0.1",
    "@types/sinon": "^17.0.2",
    "typescript": "^5.3.3",
    "@types/node": "^20.10.6",
    "@types/vscode": "^1.85.0"
  }
}
```

**Dependency Purposes**:
- `@vscode/test-cli`: CLI tool for running VS Code extension tests
- `@vscode/test-electron`: Electron-based test runner for VS Code
- `jest` + `@types/jest`: Test framework and TypeScript types
- `ts-jest`: TypeScript preprocessor for Jest
- `jest-cucumber` + `@types/jest-cucumber`: BDD framework with Gherkin support
- `fast-check`: Property-based testing library
- `sinon` + `@types/sinon`: Mocking library for process mocking
- `typescript` + `@types/node` + `@types/vscode`: TypeScript compiler and type definitions

### Required npm Scripts

```json
{
  "scripts": {
    "compile": "tsc -p ./",
    "watch": "tsc -watch -p ./",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:integration": "npm run compile && vscode-test",
    "test:integration:watch": "npm run compile && vscode-test --watch",
    "test:integration:ci": "npm run compile && vscode-test --reporter=junit",
    "test:ci": "npm run compile && npm test && npm run test:integration:ci"
  }
}
```

**Script Descriptions**:
- `compile`: Compile TypeScript to JavaScript (required for integration tests)
- `watch`: Compile TypeScript in watch mode (for development)
- `test`: Run unit and property tests with Jest
- `test:watch`: Run Jest in watch mode (re-run on file changes)
- `test:integration`: Compile then run integration tests
- `test:integration:watch`: Compile then run integration tests in watch mode
- `test:integration:ci`: Compile then run integration tests with JUnit reporting
- `test:ci`: Run all tests in CI (compile + unit + integration)

### Configuration Files

**jest.config.js** (Unit & Property Tests):
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/test'],
  testMatch: [
    '**/*.steps.ts',           // Jest-cucumber step definitions
    '**/*.property.steps.ts'   // Property test step definitions
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/out/',
    '/test/integration/'       // Exclude integration tests from Jest
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  moduleNameMapper: {
    '^vscode$': '<rootDir>/test/__mocks__/vscode.ts'
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
```

**.vscode-test.mjs** (Integration Tests):
```javascript
import { defineConfig } from '@vscode/test-cli';

export default defineConfig({
  files: 'out/test/integration/step-definitions/**/*.steps.js',
  version: 'stable',
  workspaceFolder: './test/integration/fixtures',
  extensionDevelopmentPath: '.',
  launchArgs: [
    '--disable-extensions',
    '--disable-gpu'
  ]
});
```

**tsconfig.json** (TypeScript Configuration):
```json
{
  "compilerOptions": {
    "module": "commonjs",
    "target": "ES2020",
    "outDir": "out",
    "lib": ["ES2020"],
    "sourceMap": true,
    "rootDir": ".",
    "strict": true,
    "esModuleInterop": true
  },
  "include": ["src/**/*", "test/**/*"],
  "exclude": ["node_modules", ".vscode-test"]
}
```

**Key Configuration Points**:
- Jest config excludes integration tests (they run via @vscode/test-cli)
- Integration tests require compilation to JavaScript before execution
- `.vscode-test.mjs` uses ES module format (required by @vscode/test-cli)
- TypeScript compiles both source and test files to `out/` directory
- Source maps enable debugging of TypeScript files

### Directory Structure

```
project-root/
├── .vscode-test/              # Downloaded VS Code instances (gitignored)
├── out/                       # Compiled JavaScript (gitignored)
│   └── test/
│       └── integration/
│           ├── features/      # Compiled feature files (copied)
│           └── step-definitions/  # Compiled step definitions
├── test/
│   ├── __mocks__/             # Existing Jest mocks
│   ├── features/              # Existing Jest-cucumber features (unit tests)
│   ├── property/              # Existing property-based tests
│   ├── step-definitions/      # Existing Jest step definitions (unit tests)
│   └── integration/           # NEW: Integration tests
│       ├── features/          # Gherkin feature files
│       │   ├── activation.feature
│       │   ├── commands.feature
│       │   ├── toolbar.feature
│       │   ├── keybindings.feature
│       │   ├── configuration.feature
│       │   └── workflows.feature
│       ├── step-definitions/  # Jest-cucumber step implementations
│       │   ├── activation.steps.ts
│       │   ├── commands.steps.ts
│       │   ├── toolbar.steps.ts
│       │   ├── keybindings.steps.ts
│       │   ├── configuration.steps.ts
│       │   └── workflows.steps.ts
│       ├── helpers/           # Test utilities
│       │   ├── testWorkspace.ts
│       │   ├── mockTypora.ts
│       │   └── assertions.ts
│       └── fixtures/          # Test data files
│           ├── sample.md
│           └── empty.md
├── .vscode-test.mjs           # NEW: Test configuration (ES modules)
└── package.json               # Updated with new scripts and dependencies
```

### Test Execution Flow

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant NPM as npm script
    participant Compile as TypeScript Compiler
    participant CLI as @vscode/test-cli
    participant VSCode as VS Code Instance
    participant Jest as Jest Runner
    participant Tests as Test Suites

    Dev->>NPM: npm run test:integration
    NPM->>Compile: Compile TypeScript to JavaScript
    Compile->>Compile: Generate out/ directory
    NPM->>CLI: Execute with .vscode-test.mjs config
    CLI->>CLI: Download VS Code to .vscode-test/
    CLI->>VSCode: Launch isolated instance
    VSCode->>Jest: Initialize test framework
    Jest->>Tests: Load compiled step definitions
    Tests->>Tests: Execute tests with VS Code API
    Tests->>Jest: Report results
    Jest->>CLI: Aggregate results
    CLI->>Dev: Display test output
```

## Components and Interfaces

### 1. Test Configuration (.vscode-test.mjs)

**Purpose**: Configure test runner behavior, VS Code version, and test environment

**Configuration Schema**:
```typescript
interface TestConfiguration {
  files: string;              // Glob pattern for compiled test files
  version: string;            // VS Code version (e.g., 'stable', '1.75.0')
  workspaceFolder: string;    // Path to test workspace
  extensionDevelopmentPath: string;  // Path to extension root
  launchArgs: string[];       // Additional VS Code launch arguments
}
```

**Example Configuration**:
```javascript
// .vscode-test.mjs
import { defineConfig } from '@vscode/test-cli';

export default defineConfig({
  files: 'out/test/integration/step-definitions/**/*.steps.js',  // Compiled step definitions
  version: 'stable',
  workspaceFolder: './test/integration/fixtures',
  extensionDevelopmentPath: '.',
  launchArgs: [
    '--disable-extensions',  // Disable other extensions
    '--disable-gpu'          // Better CI compatibility
  ]
});
```

**Important Notes**:
- File extension is `.mjs` (ES modules format required by @vscode/test-cli)
- `files` pattern points to compiled JavaScript in `out/` directory
- Tests must be compiled from TypeScript to JavaScript before execution
- Jest is configured separately and runs within the VS Code instance

### 2. Test Workspace Manager

**Purpose**: Create and manage temporary test workspaces with fixture files

**Interface**:
```typescript
interface TestWorkspaceManager {
  /**
   * Create a temporary workspace with specified files
   */
  createWorkspace(files: WorkspaceFile[]): Promise<string>;
  
  /**
   * Open a file in the VS Code editor
   */
  openFile(filePath: string): Promise<vscode.TextEditor>;
  
  /**
   * Clean up workspace after tests
   */
  cleanup(): Promise<void>;
  
  /**
   * Get path to a fixture file
   */
  getFixturePath(filename: string): string;
}

interface WorkspaceFile {
  name: string;
  content: string;
  language?: string;
}
```

**Implementation Approach**:
- Use VS Code's workspace API to manage test files
- Create files in the fixtures directory for persistent test data
- Use in-memory documents for dynamic test scenarios
- Ensure cleanup in afterEach hooks

### 3. Typora Mock Manager

**Purpose**: Mock Typora process launching to avoid external dependencies

**Interface**:
```typescript
interface TyporaMockManager {
  /**
   * Install mock for child_process.spawn
   */
  installMock(): void;
  
  /**
   * Verify Typora was launched with correct arguments
   */
  verifyLaunch(expectedPath: string, expectedArgs: string[]): boolean;
  
  /**
   * Get all launch attempts
   */
  getLaunchHistory(): LaunchAttempt[];
  
  /**
   * Reset mock state
   */
  reset(): void;
  
  /**
   * Simulate launch failure
   */
  simulateFailure(error: Error): void;
}

interface LaunchAttempt {
  command: string;
  args: string[];
  timestamp: number;
}
```

**Implementation Approach**:
- Use sinon to stub child_process.spawn (recommended for process mocking)
- Alternative: Use jest.spyOn for simpler scenarios
- Track all launch attempts for verification
- Allow simulation of success and failure scenarios
- Restore original behavior after tests

**Example with sinon**:
```typescript
import * as sinon from 'sinon';
import * as childProcess from 'child_process';

class TyporaMock implements TyporaMockManager {
  private spawnStub: sinon.SinonStub;
  private launchHistory: LaunchAttempt[] = [];
  
  installMock(): void {
    this.spawnStub = sinon.stub(childProcess, 'spawn').callsFake((command, args) => {
      this.launchHistory.push({ command, args, timestamp: Date.now() });
      return mockProcess; // Return mock process object
    });
  }
  
  reset(): void {
    this.spawnStub.restore();
    this.launchHistory = [];
  }
}
```

**Dependencies**:
- `sinon` and `@types/sinon` must be added to devDependencies

### 4. Test Assertion Helpers

**Purpose**: Provide domain-specific assertions for common test scenarios

**Interface**:
```typescript
interface TestAssertions {
  /**
   * Assert extension is activated
   */
  assertExtensionActivated(extensionId: string): Promise<void>;
  
  /**
   * Assert command is registered
   */
  assertCommandRegistered(commandId: string): Promise<void>;
  
  /**
   * Assert toolbar button is visible
   */
  assertToolbarButtonVisible(commandId: string): Promise<void>;
  
  /**
   * Assert configuration value matches expected
   */
  assertConfigValue(key: string, expected: any): void;
  
  /**
   * Assert keybinding is registered
   */
  assertKeybindingRegistered(key: string, command: string): Promise<void>;
}
```

### 5. Integration Test Suites

Each test suite focuses on a specific feature area using Gherkin syntax with jest-cucumber:

**activation.feature**: Extension activation behavior
```gherkin
Feature: Extension Activation
  Scenario: Activate on markdown file open
    Given VS Code is running with the extension installed
    When I open a markdown file
    Then the extension should be activated
  
  Scenario: Activate on command execution
    Given VS Code is running with the extension not yet activated
    When I execute the openInTypora command
    Then the extension should activate before executing the command
  
  Scenario: No activation for non-markdown files
    Given VS Code is running
    When I open a JavaScript file
    Then the extension should not activate
```

**commands.feature**: Command registration and execution
```gherkin
Feature: Command Registration and Execution
  Scenario: Command available in palette
    Given the extension is activated
    When I open the command palette
    Then the openInTypora command should be available
  
  Scenario: Command execution with active editor
    Given a markdown file is open in the active editor
    When I execute the openInTypora command
    Then Typora should be launched with the file path
  
  Scenario: Command execution without active editor
    Given no file is open in the editor
    When I execute the openInTypora command
    Then an error message should be displayed
```

**toolbar.feature**: Editor toolbar button behavior
```gherkin
Feature: Editor Toolbar Button
  Scenario: Button visible for markdown files
    Given the showEditorButton setting is enabled
    When I open a markdown file
    Then the toolbar button should be visible
  
  Scenario: Button hidden for non-markdown files
    Given the showEditorButton setting is enabled
    When I open a JavaScript file
    Then the toolbar button should not be visible
  
  Scenario: Button respects configuration setting
    Given the showEditorButton setting is disabled
    When I open a markdown file
    Then the toolbar button should not be visible
```

**keybindings.feature**: Keyboard shortcut functionality
```gherkin
Feature: Keyboard Shortcuts
  Scenario: Shortcut registered for markdown files
    Given a markdown file is open
    When I check the keybinding registry
    Then the Ctrl+Shift+T shortcut should be registered
  
  Scenario: Platform-specific shortcuts
    Given the extension is running on macOS
    When I check the keybinding registry
    Then the Cmd+Shift+T shortcut should be registered
```

**configuration.feature**: Configuration loading and updates
```gherkin
Feature: Configuration Management
  Scenario: Initial configuration loading
    Given the extension is activated
    When I read the configuration
    Then the default values should be loaded
  
  Scenario: Configuration change detection
    Given the extension is activated
    When I change the typoraPath setting
    Then the extension should detect the change
    And use the new path for launching Typora
```

**workflows.feature**: End-to-end user workflows
```gherkin
Feature: Complete User Workflows
  Scenario: Open file via button click
    Given a saved markdown file is open
    When I click the toolbar button
    Then Typora should launch with the file path
  
  Scenario: Open file via keyboard shortcut
    Given a saved markdown file is open
    When I press Ctrl+Shift+T
    Then Typora should launch with the file path
  
  Scenario: Unsaved file prompts for save
    Given a markdown file with unsaved changes is open
    When I trigger the openInTypora command
    Then a save prompt should be displayed
```

## Data Models

### Test Execution Context

```typescript
interface TestContext {
  // VS Code API access
  vscode: typeof import('vscode');
  
  // Extension under test
  extension: vscode.Extension<any>;
  
  // Test workspace
  workspace: TestWorkspaceManager;
  
  // Typora mock
  typoraMock: TyporaMockManager;
  
  // Test assertions
  assert: TestAssertions;
}
```

### Test Configuration Model

```typescript
interface IntegrationTestConfig {
  // VS Code version to test against
  vscodeVersion: string;
  
  // Test timeout settings
  timeouts: {
    activation: number;
    command: number;
    ui: number;
  };
  
  // Platform-specific settings
  platform: {
    name: 'win32' | 'darwin' | 'linux';
    shortcuts: Record<string, string>;
  };
  
  // Mock behavior
  mocks: {
    typoraPath: string;
    simulateFailures: boolean;
  };
}
```

### Test Result Model

```typescript
interface TestResult {
  suite: string;
  test: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  error?: {
    message: string;
    stack: string;
  };
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Workspace Creation Consistency

*For any* integration test execution, the test workspace manager should successfully create a temporary workspace with the specified fixture files before tests run.

**Validates: Requirements 8.1**

### Property 2: Cleanup Completeness

*For any* integration test execution, when tests complete (whether passing or failing), the test workspace manager should clean up all temporary test files and restore the environment to its pre-test state.

**Validates: Requirements 8.2**

### Property 3: Test Isolation

*For any* sequence of integration tests, each test should start with a clean workspace state, ensuring that modifications made by previous tests do not affect subsequent test execution.

**Validates: Requirements 8.4**

### Property 4: Mock Installation Prevents External Launches

*For any* integration test that triggers the openInTypora command, the Typora mock manager should intercept the process launch, preventing actual Typora application execution while capturing the launch attempt.

**Validates: Requirements 11.1**

### Property 5: Mock Parameter Capture Accuracy

*For any* set of launch parameters (file path, command-line arguments, environment variables), when the openInTypora command is executed in tests, the mock should accurately capture all parameters without modification or loss.

**Validates: Requirements 11.2**

### Property 6: File Operation Workspace Isolation

*For any* file system operation performed during integration tests (create, read, update, delete), the operation should target only the test workspace directory, never affecting files outside the test environment.

**Validates: Requirements 11.4**

## Error Handling

### Test Infrastructure Errors

**VS Code Download Failure**
- **Scenario**: @vscode/test-cli cannot download VS Code instance
- **Handling**: Display clear error message with network troubleshooting steps, exit with non-zero code
- **Recovery**: Retry with exponential backoff, allow manual VS Code path specification

**Extension Activation Timeout**
- **Scenario**: Extension takes too long to activate during tests
- **Handling**: Fail test with timeout error, include activation logs in output
- **Recovery**: Increase timeout in configuration, check for blocking operations in extension code

**Workspace Creation Failure**
- **Scenario**: Cannot create test workspace due to permissions or disk space
- **Handling**: Fail test suite immediately with clear error message
- **Recovery**: Check directory permissions, verify disk space, use alternative temp directory

### Test Execution Errors

**Mock Installation Failure**
- **Scenario**: Cannot install Typora process mock
- **Handling**: Skip tests that require mock, report warning
- **Recovery**: Verify mock implementation, check for conflicting mocks

**Fixture File Missing**
- **Scenario**: Required test fixture file not found
- **Handling**: Fail affected tests with clear message indicating missing file
- **Recovery**: Verify fixture files are committed to repository, check file paths

**Command Not Registered**
- **Scenario**: Expected command not found in VS Code command registry
- **Handling**: Fail test with detailed message about missing command
- **Recovery**: Verify extension activation, check package.json contributions

### CI/CD Specific Errors

**Headless Display Failure (Linux)**
- **Scenario**: xvfb not available or fails to start
- **Handling**: Provide clear error with installation instructions
- **Recovery**: Install xvfb package, verify X11 configuration

**Permission Denied in CI**
- **Scenario**: Cannot write to .vscode-test directory in CI environment
- **Handling**: Fail with permission error and directory path
- **Recovery**: Adjust CI configuration to allow writes, use alternative directory

**Timeout in CI**
- **Scenario**: Tests exceed CI job timeout
- **Handling**: Fail gracefully with partial results
- **Recovery**: Optimize test execution, split into multiple jobs, increase timeout

## Testing Strategy

### Dual Testing Approach

This feature implements a dual testing strategy where unit tests and integration tests serve complementary purposes:

**Unit Tests (Jest + jest-cucumber + fast-check)**
- Test individual components in isolation with mocked dependencies
- Fast execution (milliseconds per test)
- High iteration count for property-based tests (100+ iterations)
- Focus on business logic, edge cases, and error conditions
- Run on every file save during development
- Use Gherkin syntax for BDD-style specifications

**Integration Tests (@vscode/test-electron + Jest + jest-cucumber)**
- Test extension behavior in real VS Code environment
- Slower execution (seconds per test)
- Focus on VS Code API interactions, activation, and UI behavior
- Run before commits and in CI/CD pipeline
- Verify that mocked unit test assumptions match reality
- Use Gherkin syntax for consistency with unit tests

**Key Difference**: Integration tests run inside an actual VS Code instance with full API access, while unit tests run in Node.js with mocked VS Code API.

### Integration Test Organization

Tests are organized by feature area using Gherkin feature files and jest-cucumber step definitions:

1. **Activation Tests** (`activation.feature` + `activation.steps.ts`)
   ```gherkin
   Feature: Extension Activation
     Scenario: Extension activates on markdown file open
       Given VS Code is running with the extension installed
       When I open a markdown file
       Then the extension should be activated
   ```

2. **Command Tests** (`commands.feature` + `commands.steps.ts`)
   ```gherkin
   Feature: Command Registration
     Scenario: Command available in palette
       Given the extension is activated
       When I open the command palette
       Then the openInTypora command should be available
   ```

3. **Toolbar Tests** (`toolbar.feature` + `toolbar.steps.ts`)
   ```gherkin
   Feature: Editor Toolbar Button
     Scenario: Button visible for markdown files
       Given the showEditorButton setting is enabled
       When I open a markdown file
       Then the toolbar button should be visible
   ```

4. **Keybinding Tests** (`keybindings.feature` + `keybindings.steps.ts`)
   ```gherkin
   Feature: Keyboard Shortcuts
     Scenario: Platform-specific shortcut registration
       Given the extension is running on macOS
       When I check the keybinding registry
       Then the Cmd+Shift+T shortcut should be registered
   ```

5. **Configuration Tests** (`configuration.feature` + `configuration.steps.ts`)
   ```gherkin
   Feature: Configuration Management
     Scenario: Configuration change detection
       Given the extension is activated
       When I change the typoraPath setting
       Then the extension should use the new path
   ```

6. **Workflow Tests** (`workflows.feature` + `workflows.steps.ts`)
   ```gherkin
   Feature: Complete User Workflows
     Scenario: Open file via button click
       Given a saved markdown file is open
       When I click the toolbar button
       Then Typora should launch with the file path
   ```

### Test Execution Configuration

**Development Environment**:
```bash
# Compile TypeScript (required before running integration tests)
npm run compile

# Run all integration tests
npm run test:integration

# Run integration tests in watch mode
npm run test:integration:watch

# Run specific test suite
npm run test:integration -- --testNamePattern="activation"
```

**CI/CD Environment**:
```bash
# Run integration tests with CI-specific settings
npm run test:integration:ci

# Full CI test suite (compile + unit + integration)
npm run test:ci

# Includes:
# - TypeScript compilation
# - Headless mode (xvfb on Linux)
# - Increased timeouts
# - Verbose output
# - JUnit XML report generation
```

### Property-Based Testing in Integration Tests

While the primary property-based testing uses fast-check in unit tests, integration tests can also benefit from property-based approaches for certain scenarios using Gherkin syntax:

**Example: Configuration Value Handling**
```gherkin
# test/integration/features/configuration.property.feature
Feature: Configuration Value Handling Property
  Scenario: All valid configuration values are loaded correctly
    Given any randomly generated valid configuration
    When the configuration is applied to the extension
    Then the extension should load the configuration correctly
    And this property should hold for 50+ test cases
```

```typescript
// test/integration/step-definitions/configuration.property.steps.ts
// Feature: electron-integration-testing, Property: Configuration Loading

import { loadFeature, defineFeature } from 'jest-cucumber';
import * as fc from 'fast-check';
import * as vscode from 'vscode';

const feature = loadFeature('./test/integration/features/configuration.property.feature');

defineFeature(feature, test => {
  test('All valid configuration values are loaded correctly', ({ given, when, then, and }) => {
    given('any randomly generated valid configuration', () => {
      // Setup
    });
    
    when('the configuration is applied to the extension', () => {
      fc.assert(
        fc.property(
          fc.record({
            typoraPath: fc.string(),
            showEditorButton: fc.boolean()
          }),
          async (config) => {
            const workspaceConfig = vscode.workspace.getConfiguration('typora-markdown-editor');
            await workspaceConfig.update('typoraPath', config.typoraPath, true);
            await workspaceConfig.update('showEditorButton', config.showEditorButton, true);
            
            const loaded = workspaceConfig.get('typoraPath');
            expect(loaded).toBe(config.typoraPath);
          }
        ),
        { numRuns: 50 } // Fewer runs than unit tests due to slower execution
      );
    });
    
    then('the extension should load the configuration correctly', () => {
      // Assertion handled in property test
    });
    
    and('this property should hold for 50+ test cases', () => {
      // Verified by numRuns: 50
    });
  });
});
```

**Configuration**:
- Minimum 50 iterations per property test (vs 100 for unit tests)
- Each property test must reference its design document property
- Tag format: `// Feature: electron-integration-testing, Property {number}: {property_text}`

### Mock Strategy

Integration tests mock external dependencies while using real VS Code APIs:

**Mocked**:
- Typora process launching (child_process.spawn) using sinon
- File system operations outside test workspace
- Network requests (if any)

**Real**:
- VS Code API (vscode.*)
- Extension activation and lifecycle
- Command registration and execution
- Configuration management
- UI components (toolbar, command palette)

**Example Mock Setup**:
```typescript
// test/integration/helpers/mockTypora.ts
import * as sinon from 'sinon';
import * as childProcess from 'child_process';

export class TyporaMock {
  private spawnStub: sinon.SinonStub;
  
  install(): void {
    this.spawnStub = sinon.stub(childProcess, 'spawn').returns({
      on: sinon.stub(),
      stdout: { on: sinon.stub() },
      stderr: { on: sinon.stub() }
    } as any);
  }
  
  restore(): void {
    this.spawnStub.restore();
  }
  
  verifyLaunched(filePath: string): boolean {
    return this.spawnStub.calledWith(sinon.match.any, sinon.match.array.contains([filePath]));
  }
}
```

### Test Data Management

**Fixture Files**:
- Stored in `test/integration/fixtures/`
- Committed to repository
- Include various markdown file scenarios:
  - Empty markdown file
  - Markdown with content
  - Markdown with unsaved changes (created dynamically)
  - Non-markdown files for negative tests

**Dynamic Test Data**:
- Generated in test setup for specific scenarios
- Cleaned up in test teardown
- Use VS Code's in-memory document API when possible

### Coverage Goals

**Integration Test Coverage**:
- All activation events tested
- All contributed commands tested
- All UI contributions tested (buttons, keybindings)
- All configuration options tested
- At least one complete workflow per user interaction method

**Not Covered by Integration Tests**:
- Internal business logic (covered by unit tests)
- Edge cases and error conditions (covered by unit tests)
- Platform-specific Typora launching (mocked in integration tests)
- Performance characteristics (separate performance test suite if needed)

### Debugging Integration Tests

**VS Code Debug Configuration** (`.vscode/launch.json`):
```json
{
  "name": "Integration Tests",
  "type": "extensionHost",
  "request": "launch",
  "args": [
    "--extensionDevelopmentPath=${workspaceFolder}",
    "--extensionTestsPath=${workspaceFolder}/out/test/integration/step-definitions"
  ],
  "outFiles": ["${workspaceFolder}/out/**/*.js"],
  "preLaunchTask": "npm: compile"
}
```

**Debugging Steps**:
1. Set breakpoints in test files or extension code
2. Run "Integration Tests" debug configuration
3. VS Code opens new window with extension loaded
4. Tests execute with debugger attached
5. Execution pauses at breakpoints

**Important Notes**:
- `extensionTestsPath` points to compiled step definitions in `out/` directory
- `preLaunchTask` ensures TypeScript is compiled before debugging
- Breakpoints work in both `.ts` source files and compiled `.js` files (via source maps)

### Continuous Integration

**GitHub Actions Workflow** (example):
```yaml
name: Integration Tests

on: [push, pull_request]

jobs:
  test:
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
    runs-on: ${{ matrix.os }}
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Compile TypeScript
        run: npm run compile
      
      - name: Run unit tests
        run: npm test
      
      - name: Run integration tests (Linux)
        if: runner.os == 'Linux'
        run: xvfb-run -a npm run test:integration:ci
      
      - name: Run integration tests (Windows/macOS)
        if: runner.os != 'Linux'
        run: npm run test:integration:ci
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: test-results-${{ matrix.os }}
          path: test-results/
```

**CI-Specific Considerations**:
- Compile TypeScript before running any tests
- Use stable VS Code version for consistency
- Increase timeouts for slower CI environments
- Generate JUnit XML reports for CI dashboard integration
- Cache .vscode-test directory to speed up subsequent runs
- Run on multiple platforms to catch platform-specific issues
- Use xvfb on Linux for headless VS Code execution

**Required npm Scripts for CI**:
```json
{
  "scripts": {
    "compile": "tsc -p ./",
    "test": "jest",
    "test:integration": "vscode-test",
    "test:integration:ci": "vscode-test --reporter=junit",
    "test:ci": "npm run compile && npm test && npm run test:integration:ci"
  }
}
```

### Test Maintenance

**When to Update Integration Tests**:
- New commands added to extension
- New UI contributions (buttons, menus, keybindings)
- Changes to activation events
- New configuration options
- Changes to VS Code API usage

**When to Update Unit Tests Instead**:
- Changes to business logic
- New error handling paths
- New edge cases discovered
- Performance optimizations
- Internal refactoring

**Test Review Checklist**:
- [ ] Test names clearly describe what is being tested (Gherkin scenarios)
- [ ] Tests are independent and can run in any order
- [ ] Mocks are properly installed and cleaned up (sinon stubs restored)
- [ ] Test workspace is cleaned up after each test
- [ ] Assertions are specific and meaningful
- [ ] Error messages are helpful for debugging
- [ ] Tests run successfully on all platforms
- [ ] Tests complete within reasonable time (< 30s per suite)
- [ ] TypeScript compiles without errors before test execution
- [ ] Feature files and step definitions are in sync

**Gherkin Best Practices**:
- Keep scenarios focused on a single behavior
- Use descriptive scenario names
- Avoid technical implementation details in feature files
- Reuse step definitions across scenarios when possible
- Keep step definitions simple and readable
