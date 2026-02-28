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
- Generate random test cases
- Useful for finding edge cases
- Document correctness properties

## Testing Standards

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

### VS Code Extension Testing Stack
- **Unit Testing**: Jest with jest-cucumber (BDD/Gherkin syntax)
- **Property-Based Testing**: fast-check (100+ iterations per property)
- **Integration Testing**: @vscode/test-cli + @vscode/test-electron
- **UI Automation** (optional): vscode-extension-tester (Selenium WebDriver)
- **Mocking**: Jest mocks for VS Code API

### Integration Testing Architecture
VS Code extensions require special testing infrastructure to avoid corrupting the development environment:

**@vscode/test-cli + @vscode/test-electron**:
- Automatically downloads isolated VS Code instance to `.vscode-test/`
- Runs tests in Extension Development Host (separate process)
- Zero risk to main VS Code installation
- Supports CI/CD pipelines
- Configuration via `.vscode-test.js`

**vscode-extension-tester** (for UI testing):
- Full UI automation using Selenium WebDriver
- Tests actual user interactions (clicks, menus, typing)
- Downloads isolated VS Code instance
- Tests real UI behavior, not just API calls

### Safe Testing Practices
1. **Never test in production VS Code**: Always use Extension Development Host
2. **Use isolated profiles**: Create test profiles for manual testing
3. **Automated tests only**: Use `@vscode/test-cli` for repeatable, safe tests
4. **CI/CD integration**: Run tests automatically on every commit
5. **Fresh environment**: Tests run in clean VS Code instance each time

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
