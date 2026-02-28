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

### 2. Integration Tests (@vscode/test-cli)
**Purpose**: Test extension behavior in actual VS Code environment

**Tools**:
- `@vscode/test-cli`: Official VS Code test CLI
- `@vscode/test-electron`: Electron-based test runner

**How it works**:
1. Downloads isolated VS Code instance to `.vscode-test/`
2. Installs your extension in that instance
3. Runs tests with full VS Code API access
4. Cleans up after tests complete

**Configuration** (`.vscode-test.js`):
```javascript
const { defineConfig } = require('@vscode/test-cli');

module.exports = defineConfig({
  files: 'out/test/integration/**/*.test.js',
  version: 'stable',
  workspaceFolder: './test-fixtures',
  mocha: {
    ui: 'bdd',
    timeout: 10000
  }
});
```

**Example Test**:
```typescript
import * as vscode from 'vscode';
import * as assert from 'assert';

suite('Extension Integration Tests', () => {
  test('Extension activates on markdown file', async () => {
    const doc = await vscode.workspace.openTextDocument({
      content: '# Test',
      language: 'markdown'
    });
    await vscode.window.showTextDocument(doc);
    
    const ext = vscode.extensions.getExtension('publisher.extension-name');
    assert.ok(ext?.isActive);
  });
});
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
├── features/              # Gherkin feature files (BDD)
│   ├── fileValidation.feature
│   ├── commandHandling.feature
│   └── errorHandling.feature
├── step-definitions/      # Jest-cucumber step implementations
│   ├── fileValidator.steps.ts
│   └── commandHandler.steps.ts
├── property/              # Property-based test features
│   ├── fileRecognition.property.feature
│   └── launchCommand.property.feature
├── integration/           # VS Code integration tests
│   ├── extension.test.ts
│   └── activation.test.ts
└── ui/                    # UI automation tests (optional)
    └── button.test.ts
```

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
# Run integration tests (downloads VS Code automatically)
npm run test:integration

# Run with specific VS Code version
npm run test:integration -- --version insiders

# Run with debugging
npm run test:integration -- --debug
```

### CI/CD
```bash
# Run all tests in CI
npm run test:ci

# This runs:
# 1. Unit tests with coverage
# 2. Integration tests with stable VS Code
# 3. Compilation checks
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
- Mock external processes (Typora launch)
- Mock VS Code API when appropriate

### 3. Test Real Behavior
- Use integration tests for VS Code API interactions
- Test actual extension activation
- Verify command registration

### 4. Property-Based Testing
- Define correctness properties
- Use fast-check for random test generation
- Run 100+ iterations per property

### 5. Continuous Integration
- Run tests on every commit
- Test on multiple platforms (Windows, macOS, Linux)
- Test with multiple VS Code versions (stable, insiders)

## Debugging Tests

### Unit Tests
```bash
# Debug in VS Code
# 1. Set breakpoints in test files
# 2. Run "Debug Jest Tests" from Run panel
```

### Integration Tests
```bash
# Debug with VS Code
# 1. Add launch configuration:
{
  "type": "extensionHost",
  "request": "launch",
  "name": "Debug Integration Tests",
  "args": ["--extensionDevelopmentPath=${workspaceFolder}"]
}
# 2. Set breakpoints
# 3. Press F5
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
      - run: npm ci
      - run: npm test
      - run: npm run test:integration
      - run: xvfb-run -a npm run test:integration  # Linux only
```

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
