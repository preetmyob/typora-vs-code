---
inclusion: auto
fileMatchPattern: "test/**/*"
---

# VS Code Extension Testing Architecture

## Overview
This project uses a comprehensive testing strategy specifically designed for VS Code extensions, ensuring safe, isolated, and automated testing without corrupting the development environment.

## Testing Stack

### 1. Unit & BDD Tests (Jest + jest-cucumber)
**Purpose**: Test individual components and business logic with human-readable specifications

**Tools**:
- `jest`: Test runner and assertion library
- `jest-cucumber`: BDD framework using Gherkin syntax
- `fast-check`: Property-based testing library

**Location**: 
- Feature files: `test/features/*.feature`
- Step definitions: `test/step-definitions/*.steps.ts`
- Property tests: `test/property/*.property.feature`

**Example**:
```gherkin
Feature: File Validation
  Scenario: Recognize markdown files
    Given a file "test.md" is open
    When the validator checks the file
    Then the file should be recognized as markdown
```

**Run**: `npm test`

### 2. Integration Tests (@vscode/test-cli + Jest + Gherkin)
**Purpose**: Test extension behavior in actual VS Code environment

**Tools**:
- `@vscode/test-cli`: Official VS Code test CLI
- `@vscode/test-electron`: Electron-based test runner
- `jest`: Test runner (same as unit tests for consistency)
- `jest-cucumber`: BDD framework using Gherkin syntax
- `@types/jest`: TypeScript definitions for Jest

**How it works**:
1. Downloads isolated VS Code instance to `.vscode-test/`
2. Installs your extension in that instance
3. Runs Jest tests with full VS Code API access
4. Cleans up after tests complete

**Why Jest instead of Mocha?**
- Consistency: All tests (unit, property, integration) use the same framework
- BDD Support: jest-cucumber provides Gherkin syntax for integration tests
- Familiarity: Developers only learn one testing framework
- Tooling: Single test configuration, single test runner

**Configuration** (`.vscode-test.mjs`):
```javascript
import { defineConfig } from '@vscode/test-cli';

export default defineConfig({
  files: 'out/test/integration/suite/**/*.test.js',
  version: 'stable',
  workspaceFolder: './test/integration/fixtures',
  extensionDevelopmentPath: '.',
  launchArgs: [
    '--disable-extensions',  // Disable other extensions
    '--disable-gpu'          // Better CI compatibility
  ]
});
```

**Test Structure** (Gherkin + Jest):
```gherkin
# test/integration/features/activation.feature
Feature: Extension Activation
  Scenario: Extension activates on markdown file
    Given VS Code is running with the extension installed
    When I open a markdown file
    Then the extension should be activated
```

```typescript
// test/integration/step-definitions/activation.steps.ts
import { loadFeature, defineFeature } from 'jest-cucumber';
import * as vscode from 'vscode';

const feature = loadFeature('./test/integration/features/activation.feature');

defineFeature(feature, test => {
  test('Extension activates on markdown file', ({ given, when, then }) => {
    let extension: vscode.Extension<any> | undefined;
    
    given('VS Code is running with the extension installed', () => {
      extension = vscode.extensions.getExtension('publisher.extension-name');
      expect(extension).toBeDefined();
    });
    
    when('I open a markdown file', async () => {
      const doc = await vscode.workspace.openTextDocument({
        content: '# Test',
        language: 'markdown'
      });
      await vscode.window.showTextDocument(doc);
    });
    
    then('the extension should be activated', () => {
      expect(extension?.isActive).toBe(true);
    });
  });
});
```

**Compilation**:
Integration tests must be compiled to JavaScript before running:
```bash
# Compile TypeScript tests
npm run compile

# Run integration tests (runs compiled JS files)
npm run test:integration
```

**Run**: `npm run test:integration`

### 3. UI Automation Tests (vscode-extension-tester)
**Purpose**: Test actual UI interactions (buttons, menus, dialogs)

**Tools**:
- `vscode-extension-tester`: Selenium-based UI testing framework

**How it works**:
1. Downloads isolated VS Code instance
2. Launches VS Code with ChromeDriver
3. Automates UI interactions via Selenium WebDriver
4. Tests real user workflows

**Example Test**:
```typescript
import { VSBrowser, EditorView, Workbench } from 'vscode-extension-tester';

describe('UI Tests', () => {
  it('should show button on markdown file', async () => {
    const workbench = new Workbench();
    await workbench.executeCommand('Open File');
    
    const editor = new EditorView();
    const button = await editor.findElement(/* button selector */);
    assert.ok(button.isDisplayed());
  });
});
```

**Run**: `npm run test:ui`

## Safety Guarantees

### Isolated Testing Environment
✅ **Extension Development Host**: Separate VS Code process  
✅ **Downloaded VS Code**: Fresh instance in `.vscode-test/`  
✅ **Separate Storage**: No shared settings or extensions  
✅ **Clean State**: Fresh environment for each test run  
✅ **No Corruption Risk**: Main VS Code installation never touched  

### Testing Workflow
```
Developer's VS Code (untouched)
         ↓
    Press F5 or npm test
         ↓
Extension Development Host (isolated)
         ↓
    Tests run safely
         ↓
    Results reported
         ↓
    Clean shutdown
```

## Test Organization

```
test/
├── features/              # Gherkin feature files (unit tests)
│   ├── fileValidation.feature
│   ├── commandHandling.feature
│   └── errorHandling.feature
├── step-definitions/      # Jest-cucumber step implementations (unit tests)
│   ├── fileValidator.steps.ts
│   └── commandHandler.steps.ts
├── property/              # Property-based test features
│   ├── fileRecognition.property.feature
│   ├── fileRecognition.property.steps.ts
│   ├── launchCommand.property.feature
│   └── launchCommand.property.steps.ts
├── integration/           # VS Code integration tests
│   ├── features/          # Gherkin feature files (integration tests)
│   │   ├── activation.feature
│   │   └── commands.feature
│   ├── step-definitions/  # Jest-cucumber step implementations (integration tests)
│   │   ├── activation.steps.ts
│   │   └── commands.steps.ts
│   ├── helpers/           # Test utilities
│   │   ├── testWorkspace.ts
│   │   ├── mockTypora.ts
│   │   └── assertions.ts
│   └── fixtures/          # Test data files
│       ├── sample.md
│       └── empty.md
└── __mocks__/             # Jest mocks
    └── vscode.ts
```

**Key Principles**:
- All tests use Gherkin syntax (`.feature` files)
- All tests use Jest + jest-cucumber (consistent framework)
- Property tests go in `test/property/` with `.property.feature` extension
- Integration tests go in `test/integration/` with same structure as unit tests
- Test helpers and utilities go in `test/integration/helpers/`
- Fixture files go in `test/integration/fixtures/`

## Running Tests

### Development
```bash
# Run all unit/BDD tests
npm test

# Run specific test suite
npm test -- fileValidation

# Run with coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

### Integration Testing
```bash
# Compile TypeScript (required before running integration tests)
npm run compile

# Run integration tests (downloads VS Code automatically)
npm run test:integration

# Run integration tests with debugging
npm run test:integration:debug

# Run specific integration test suite
npm run test:integration -- --testNamePattern="activation"
```

### CI/CD
```bash
# Run all tests in CI
npm run test:ci

# This runs:
# 1. Compile TypeScript
# 2. Unit tests with coverage
# 3. Integration tests with stable VS Code
```

## Manual Testing (When Needed)

### Option 1: Extension Development Host (Recommended)
Press `F5` in VS Code to launch isolated instance with your extension loaded.

### Option 2: Test Profile
```bash
# Create isolated profile for manual testing
code --profile "Extension Testing" --extensionDevelopmentPath=$(pwd)
```

### Option 3: Install VSIX in Test Profile
```bash
# Package extension
npm run package

# Install in test profile
code --profile "VSIX Testing" --install-extension *.vsix
```

## Best Practices

### 1. Test Isolation
- Each test should be independent
- Clean up resources after tests
- Don't rely on test execution order

### 2. Mock External Dependencies
- Mock file system operations
- Mock external processes (Typora launch) using sinon or jest.spyOn
- Mock VS Code API when appropriate (use test/__mocks__/vscode.ts)

### 3. Test Real Behavior
- Use integration tests for VS Code API interactions
- Test actual extension activation
- Verify command registration

### 4. Property-Based Testing
- Define correctness properties in Gherkin feature files
- Use fast-check for random test generation within step definitions
- Run 100+ iterations per property (50+ for integration tests)
- Tag each property test with reference to design document property

### 5. Continuous Integration
- Run tests on every commit
- Test on multiple platforms (Windows, macOS, Linux)
- Test with multiple VS Code versions (stable, insiders)

## Debugging Tests

### Unit Tests
```bash
# Debug in VS Code
# 1. Set breakpoints in test files or source files
# 2. Run "Debug Jest Tests" from Run panel
# 3. Or use VS Code's built-in Jest extension
```

### Integration Tests
```bash
# Debug with VS Code
# 1. Add launch configuration to .vscode/launch.json:
{
  "name": "Integration Tests",
  "type": "extensionHost",
  "request": "launch",
  "args": [
    "--extensionDevelopmentPath=${workspaceFolder}",
    "--extensionTestsPath=${workspaceFolder}/out/test/integration"
  ],
  "outFiles": ["${workspaceFolder}/out/**/*.js"],
  "preLaunchTask": "npm: compile"
}
# 2. Set breakpoints in test files or extension code
# 3. Press F5 or select "Integration Tests" from Run panel
# 4. VS Code opens new window with extension loaded
# 5. Tests execute with debugger attached
```

## CI/CD Configuration

### GitHub Actions Example
```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run compile
      - run: npm test
      - run: npm run test:integration
      - name: Run integration tests with xvfb (Linux only)
        if: runner.os == 'Linux'
        run: xvfb-run -a npm run test:integration
```

**Key Points**:
- Compile TypeScript before running tests
- Run unit tests first (faster feedback)
- Run integration tests on all platforms
- Use xvfb on Linux for headless VS Code

## Troubleshooting

### Tests Fail to Start
- Ensure `@vscode/test-cli` is installed
- Check `.vscode-test.js` configuration
- Verify VS Code can be downloaded (network access)

### Extension Not Activating in Tests
- Check activation events in `package.json`
- Verify extension is compiled (`npm run compile`)
- Check for errors in Extension Development Host console

### Flaky Tests
- Add proper wait conditions
- Increase timeouts for slow operations
- Ensure tests clean up properly

### VS Code Download Issues
- Check network connectivity
- Clear `.vscode-test/` directory
- Specify explicit VS Code version in config

## Resources

- [VS Code Extension Testing Guide](https://code.visualstudio.com/api/working-with-extensions/testing-extension)
- [@vscode/test-cli Documentation](https://www.npmjs.com/package/@vscode/test-cli)
- [vscode-extension-tester Wiki](https://github.com/redhat-developer/vscode-extension-tester/wiki)
- [Jest Documentation](https://jestjs.io/)
- [jest-cucumber Guide](https://github.com/bencompton/jest-cucumber)
- [fast-check Documentation](https://fast-check.dev/)
