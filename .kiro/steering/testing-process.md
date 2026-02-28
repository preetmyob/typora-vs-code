---
inclusion: auto
---

# Testing Process

## Testing Philosophy
- Test early and often
- Aim for high coverage of critical paths
- Write tests that document behavior
- Keep tests maintainable and readable

## Testing Pyramid
1. **Unit Tests** (70%): Test individual functions and components in isolation
2. **Integration Tests** (20%): Test interactions between components
3. **End-to-End Tests** (10%): Test complete user workflows

## Test Types

### Unit Tests
- Test individual functions, methods, and components
- Mock external dependencies
- Fast execution
- High coverage target: 80%+

### Integration Tests
- Test component interactions
- Test API endpoints
- Test database operations
- Use test databases or containers

### End-to-End Tests
- Test critical user journeys
- Test across the full stack
- Run in staging environment
- Focus on happy paths and critical flows

### Property-Based Tests
- Test invariants and properties that should always hold
- Generate random test cases using fast-check
- Useful for finding edge cases
- Document correctness properties in design document
- **Format**: Use Gherkin syntax with fast-check in step definitions
- **Iterations**: Minimum 100 for unit tests, 50 for integration tests
- **Tagging**: Reference design document property in comments

**Example**:
```gherkin
# test/property/pathConversion.property.feature
Feature: Path Conversion Property
  Scenario: All paths are converted to absolute form
    Given any randomly generated file path
    When the path is passed to Typora launcher
    Then the path should be converted to absolute form
    And this property should hold for 100+ test cases
```

```typescript
// test/property/pathConversion.property.steps.ts
// Feature: typora-markdown-editor, Property 2: Absolute Path Conversion

import { loadFeature, defineFeature } from 'jest-cucumber';
import * as fc from 'fast-check';

const feature = loadFeature('./test/property/pathConversion.property.feature');

defineFeature(feature, test => {
  test('All paths are converted to absolute form', ({ given, when, then, and }) => {
    given('any randomly generated file path', () => {
      // Setup
    });
    
    when('the path is passed to Typora launcher', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.string(), // relative paths
            fc.string().map(s => `/${s}`), // absolute paths
            fc.string().map(s => `./${s}`) // workspace-relative
          ),
          (path) => {
            const result = convertToAbsolutePath(path);
            expect(result).toMatch(/^[/\\]|^[A-Z]:[/\\]/); // Unix or Windows absolute
          }
        ),
        { numRuns: 100 }
      );
    });
    
    then('the path should be converted to absolute form', () => {
      // Assertion handled in property test
    });
    
    and('this property should hold for 100+ test cases', () => {
      // Verified by numRuns: 100
    });
  });
});
```

### Integration Tests
- Test component interactions with real VS Code API
- Test extension activation and lifecycle
- Test VS Code API endpoints
- Use test workspace for file operations
- Mock external dependencies (Typora, network, etc.)
- **Format**: Use Gherkin syntax with jest-cucumber
- **Structure**: Same as unit tests (features/ + step-definitions/)
- **Compilation**: Must compile TypeScript to JavaScript first

**Example**:
```gherkin
# test/integration/features/activation.feature
Feature: Extension Activation
  Scenario: Activate on markdown file
    Given VS Code is running
    When I open a markdown file
    Then the extension should activate
```

```typescript
// test/integration/step-definitions/activation.steps.ts
import { loadFeature, defineFeature } from 'jest-cucumber';
import * as vscode from 'vscode';

const feature = loadFeature('./test/integration/features/activation.feature');

defineFeature(feature, test => {
  test('Activate on markdown file', ({ given, when, then }) => {
    let extension: vscode.Extension<any> | undefined;
    
    given('VS Code is running', () => {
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
    
    then('the extension should activate', () => {
      expect(extension?.isActive).toBe(true);
    });
  });
});
```

## Testing Standards

### Test-Driven Development (TDD)
All code MUST be developed using the red-green-refactor cycle:

1. **Red**: Write a failing test first (in Gherkin syntax)
   - Write feature file describing desired behavior
   - Write step definitions that will fail
   - Run tests to confirm they fail

2. **Green**: Write minimal code to make the test pass
   - Implement just enough code to pass the test
   - No extra features or optimizations yet
   - Run tests to confirm they pass

3. **Refactor**: Improve code structure while keeping tests green
   - Extract common logic
   - Improve naming and organization
   - Run tests to confirm they still pass

**Example TDD Workflow**:
```gherkin
# RED: Write failing test
Feature: File Validation
  Scenario: Recognize .md files
    Given a file "test.md"
    When I check if it's markdown
    Then it should be recognized as markdown
```

```typescript
// GREEN: Minimal implementation
isMarkdownFile(file: string): boolean {
  return file.endsWith('.md');
}

// REFACTOR: Improve implementation
private readonly MARKDOWN_EXTENSIONS = ['.md', '.markdown'];

isMarkdownFile(file: string): boolean {
  return this.MARKDOWN_EXTENSIONS.some(ext => 
    file.toLowerCase().endsWith(ext)
  );
}
```

### Test Structure
- **Arrange**: Set up test data and conditions
- **Act**: Execute the code under test
- **Assert**: Verify the expected outcome

### Test Naming
- Descriptive test names that explain what is being tested
- Format: `should [expected behavior] when [condition]`
- Example: `should return 404 when user not found`

### Test Data
- Use factories or fixtures for test data
- Keep test data minimal and relevant
- Avoid hardcoded values when possible

## Continuous Integration
- All tests must pass before merging
- Run tests automatically on pull requests
- Monitor test execution time
- Fail fast on test failures

## Test Coverage
- Measure code coverage
- Focus on meaningful coverage, not just numbers
- Prioritize testing critical business logic
- Review coverage reports regularly

## Testing Tools

### Required Dependencies

**Unit & Property Testing**:
```bash
npm install --save-dev jest @types/jest ts-jest
npm install --save-dev jest-cucumber @types/jest-cucumber
npm install --save-dev fast-check
```

**Integration Testing**:
```bash
npm install --save-dev @vscode/test-cli @vscode/test-electron
npm install --save-dev @types/mocha  # For VS Code API types
```

**Mocking**:
```bash
npm install --save-dev sinon @types/sinon  # For process mocking
# Jest built-in mocks for most other cases
```

**TypeScript**:
```bash
npm install --save-dev typescript @types/node @types/vscode
```

### Required npm Scripts

Add these scripts to `package.json`:

```json
{
  "scripts": {
    "compile": "tsc -p ./",
    "watch": "tsc -watch -p ./",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:integration": "vscode-test",
    "test:integration:watch": "vscode-test --watch",
    "test:ci": "npm run compile && npm test && npm run test:integration"
  }
}
```

**Script Descriptions**:
- `compile`: Compile TypeScript to JavaScript (required for integration tests)
- `watch`: Compile TypeScript in watch mode (for development)
- `test`: Run unit and property tests with Jest
- `test:watch`: Run Jest in watch mode (re-run on file changes)
- `test:integration`: Run integration tests with @vscode/test-cli
- `test:integration:watch`: Run integration tests in watch mode
- `test:ci`: Run all tests in CI (compile + unit + integration)

### VS Code Extension Testing Stack
- **Unit Testing**: Jest with jest-cucumber (BDD/Gherkin syntax)
- **Property-Based Testing**: fast-check (100+ iterations per property, 50+ for integration)
- **Integration Testing**: @vscode/test-cli + @vscode/test-electron + Jest + jest-cucumber
- **Mocking**: Jest mocks + sinon for process mocking
- **Test Compilation**: TypeScript compiled to JavaScript before test execution

**Key Principle**: All tests use Jest + Gherkin for consistency across unit, property, and integration tests.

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
  files: 'out/test/integration/**/*.steps.js',  // Compiled step definitions
  version: 'stable',
  workspaceFolder: './test/integration/fixtures',
  extensionDevelopmentPath: '.',
  launchArgs: [
    '--disable-extensions',  // Disable other extensions for isolation
    '--disable-gpu'          // Better CI compatibility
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
    "rootDir": "src",
    "strict": true
  },
  "include": ["src/**/*", "test/**/*"],
  "exclude": ["node_modules", "out"]
}
```

**Key Points**:
- Use `.mjs` extension for @vscode/test-cli config (ES modules)
- Integration tests run compiled `.js` files from `out/` directory
- Jest config points to `.ts` files (Jest compiles on the fly)
- Include test files in TypeScript compilation

### Integration Testing Architecture
VS Code extensions require special testing infrastructure to avoid corrupting the development environment:

**@vscode/test-cli + @vscode/test-electron + Jest**:
- Automatically downloads isolated VS Code instance to `.vscode-test/`
- Runs Jest tests in Extension Development Host (separate process)
- Zero risk to main VS Code installation
- Supports CI/CD pipelines
- Configuration via `.vscode-test.mjs` (ES module format)
- Tests must be compiled from TypeScript to JavaScript before execution

**Why Jest for Integration Tests?**
- Consistency: Same framework for unit, property, and integration tests
- BDD Support: jest-cucumber works with @vscode/test-cli
- Single Configuration: One test runner, one set of tools
- Developer Experience: Learn once, use everywhere

**Test Structure**:
```
test/integration/
├── features/              # Gherkin feature files
│   └── activation.feature
├── step-definitions/      # Jest-cucumber implementations
│   └── activation.steps.ts
├── helpers/               # Test utilities
│   └── testWorkspace.ts
└── fixtures/              # Test data
    └── sample.md
```

### Safe Testing Practices
1. **Never test in production VS Code**: Always use Extension Development Host or @vscode/test-cli
2. **Compile before testing**: Integration tests require compiled JavaScript
3. **Use isolated profiles**: Create test profiles for manual testing if needed
4. **Automated tests only**: Use @vscode/test-cli for repeatable, safe tests
5. **CI/CD integration**: Run tests automatically on every commit
6. **Fresh environment**: Tests run in clean VS Code instance each time
7. **Mock external dependencies**: Use sinon or jest.spyOn for process mocking

## When to Write Tests
- Write tests for new features (TDD encouraged)
- Write tests when fixing bugs
- Add tests for refactored code
- Update tests when requirements change

## Test Maintenance
- Keep tests up to date with code changes
- Remove obsolete tests
- Refactor tests when they become hard to maintain
- Review and improve flaky tests
