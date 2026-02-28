---
inclusion: auto
---

# Security Practices for VS Code Extension Development

## Overview
This document outlines security best practices for developing VS Code extensions with Node.js/TypeScript, focusing on local development and extension security.

## Dependency Security

### 1. Minimize Dependencies
**Principle**: Every dependency is a potential security risk.

**Practices**:
- ✅ Audit new dependencies before adding them
- ✅ Question if you really need a package (can you implement it yourself?)
- ✅ Prefer packages with fewer transitive dependencies
- ✅ Remove unused dependencies regularly
- ❌ Don't add packages for trivial functionality

**Review Checklist**:
```bash
# Before adding a dependency, check:
npm info <package-name>  # Check maintainers, downloads, last update
npm view <package-name> dependencies  # Check transitive deps
npm audit  # Check for known vulnerabilities
```

### 2. Lock File Management
**Purpose**: Ensure reproducible builds and prevent supply chain attacks.

**Practices**:
- ✅ Always commit `package-lock.json`
- ✅ Review lock file changes in PRs
- ❌ Never delete lock file to "fix" issues

**Lock File Integrity**:
```bash
# Verify lock file is in sync
npm install --package-lock-only
```

### 3. Regular Security Audits
**Frequency**: Weekly or before each release.

**Automated Auditing**:
```bash
# Check for vulnerabilities
npm audit

# Fix automatically (review changes!)
npm audit fix

# Fix including breaking changes (careful!)
npm audit fix --force

# Generate detailed report
npm audit --json > audit-report.json
```

### 4. Dependency Updates Strategy

**Update Cadence**:
- **Security patches**: Immediately (within 24 hours)
- **Minor updates**: Weekly or bi-weekly
- **Major updates**: Monthly, with thorough testing

**Safe Update Process**:
```bash
# 1. Check outdated packages
npm outdated

# 2. Update dev dependencies first (safer)
npm update --dev

# 3. Run full test suite
npm test

# 4. Update production dependencies one at a time
npm update <package-name>

# 5. Test thoroughly after each update
npm test
```

### 5. Vulnerability Severity Triage

**Priority Levels**:
1. **Critical/High**: Fix immediately
2. **Moderate**: Fix within 2 weeks
3. **Low**: Fix during regular maintenance

**Triage Process**:
```bash
# 1. Identify vulnerability
npm audit

# 2. Check if it affects your code
# - Is the vulnerable function used?
# - What's the attack vector?

# 3. Check for fixes
npm audit fix --dry-run

# 4. If no fix available:
# - Can you update to a patched version?
# - Can you replace the dependency?
# - Document the decision if accepting risk
```

### 6. Development Dependencies Only
**Note**: This extension has NO production dependencies (all are devDependencies).

**Current Setup**:
```json
{
  "dependencies": {},
  "devDependencies": {
    // Build tools, testing, linting only
  }
}
```

**Benefits**:
- Smaller extension package size
- Fewer security risks in published extension
- Easier to audit

## TypeScript Security

### 1. Strict Mode (Already Enabled)
**Current Configuration** (tsconfig.json):
```json
{
  "compilerOptions": {
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true
  }
}
```

**Benefits**:
- Catches null/undefined errors at compile time
- Prevents implicit any types
- Enforces proper function signatures
- Reduces runtime errors

### 2. Type Safety Best Practices
```typescript
// ✅ Use explicit types
function processFile(filePath: string): Promise<void> {
  // ...
}

// ✅ Avoid 'any' type
// ❌ Bad
function process(data: any) { }

// ✅ Good
function process(data: unknown) {
  if (typeof data === 'string') {
    // Now TypeScript knows it's a string
  }
}
```

## Code Security Practices

### 1. Input Validation
```typescript
// ✅ Validate all user input
function validateFilePath(filePath: string): boolean {
  if (!filePath || typeof filePath !== 'string') {
    return false;
  }
  // Additional validation
  return true;
}
```

### 2. File System Operations
```typescript
import * as path from 'path';

// ❌ Bad - vulnerable to path traversal
const filePath = userInput;

// ✅ Good - validate and sanitize
const basePath = '/safe/directory';
const filePath = path.join(basePath, path.basename(userInput));
if (!filePath.startsWith(basePath)) {
  throw new Error("Invalid file path");
}

// ✅ Use path.join() for cross-platform compatibility
const fullPath = path.join(workspaceRoot, relativePath);
```

### 3. Command Execution
```typescript
import { spawn } from 'child_process';

// ❌ Bad - command injection risk
exec(`typora ${userFilePath}`);

// ✅ Good - use spawn with arguments array
spawn('typora', [userFilePath]);
```

**Why spawn is safer**:
- Arguments are passed as array, not concatenated
- No shell interpretation
- Prevents command injection

### 4. Avoid Dynamic Code Execution
```typescript
// ❌ Never do this
eval(userInput);
new Function(userInput)();
setTimeout(userInput, 1000);

// ✅ Use safe alternatives
const allowedFunctions = {
  add: (a: number, b: number) => a + b,
  subtract: (a: number, b: number) => a - b
};
const fn = allowedFunctions[userInput];
if (fn) fn(1, 2);
```

## VS Code Extension Specific Security

### 1. Extension Permissions
**Current Activation Events**:
```json
{
  "activationEvents": [
    "onLanguage:markdown"
  ]
}
```

**Best Practices**:
- ✅ Request minimal permissions (we only activate on markdown files)
- ✅ Document why each permission is needed
- ❌ Don't request unnecessary workspace access

### 2. Configuration Security
```typescript
// ✅ Validate configuration values
function getTyporaPath(): string | undefined {
  const config = vscode.workspace.getConfiguration('typora-markdown-editor');
  const customPath = config.get<string>('typoraPath');
  
  if (customPath && typeof customPath === 'string') {
    // Validate path exists and is executable
    return customPath;
  }
  return undefined;
}
```

### 3. Error Handling
```typescript
// ❌ Exposes internal details
catch (error) {
  vscode.window.showErrorMessage(error.stack);
}

// ✅ Generic error messages to users, detailed logs internally
catch (error) {
  outputChannel.appendLine(`Error: ${error}`);
  vscode.window.showErrorMessage('Failed to open file in Typora. Check output for details.');
}
```

### 4. No Webviews = Reduced Attack Surface
**Note**: This extension doesn't use webviews, which eliminates:
- XSS vulnerabilities
- CSP configuration concerns
- Remote script loading risks

## Linting and Static Analysis

### 1. ESLint Setup (Recommended)
```bash
npm install --save-dev eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
npm install --save-dev eslint-plugin-security
```

**Configuration** (.eslintrc.json):
```json
{
  "parser": "@typescript-eslint/parser",
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:security/recommended"
  ],
  "plugins": ["@typescript-eslint", "security"],
  "rules": {
    "no-eval": "error",
    "no-implied-eval": "error",
    "no-new-func": "error",
    "security/detect-child-process": "warn",
    "security/detect-non-literal-fs-filename": "warn",
    "@typescript-eslint/no-explicit-any": "warn"
  }
}
```

**Add to package.json**:
```json
{
  "scripts": {
    "lint": "eslint src --ext .ts",
    "lint:fix": "eslint src --ext .ts --fix"
  }
}
```

**Run**:
```bash
npm run lint
npm run lint:fix  # Auto-fix issues
```

### 2. Pre-commit Hooks (Optional but Recommended)
```bash
npm install --save-dev husky lint-staged
npx husky install
```

**Configuration** (package.json):
```json
{
  "lint-staged": {
    "*.ts": [
      "eslint --fix",
      "git add"
    ]
  }
}
```

**Setup hook**:
```bash
npx husky add .husky/pre-commit "npx lint-staged"
```

**What it does**:
- Runs ESLint on staged files before commit
- Prevents committing code with linting errors
- Auto-fixes issues when possible

## Secrets Management

### 1. No Secrets in Code
```typescript
// ❌ Never hardcode secrets
const apiKey = "sk-1234567890abcdef";

// ✅ Use environment variables (if needed)
const apiKey = process.env.API_KEY;
if (!apiKey) {
  throw new Error("API_KEY environment variable is required");
}
```

**Note**: This extension doesn't use API keys or secrets, but follow this pattern if you add external integrations.

### 2. .gitignore Configuration
**Current .gitignore**:
```
node_modules
out
*.vsix
.vscode-test/
coverage/
```

**Add if needed**:
```
.env
.env.local
*.log
*.pem
*.key
```

## Testing Security

### 1. Test Coverage (Already Configured)
**Current jest.config.js**:
```javascript
{
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
}
```

**Why it matters**:
- Untested code is more likely to have security bugs
- High coverage ensures edge cases are tested
- Tests document expected behavior

### 2. Mock External Dependencies
```typescript
// ✅ Mock child_process in tests
jest.mock('child_process');

// ✅ Mock file system operations
jest.mock('fs');

// ✅ Mock VS Code API
jest.mock('vscode');
```

**Benefits**:
- Tests don't execute actual commands
- No risk of damaging system during tests
- Faster test execution

## Extension Publishing Security

### 1. Review Before Publishing
**Checklist**:
- [ ] Run `npm audit` and fix all issues
- [ ] Run `npm test` and ensure all tests pass
- [ ] Run `npm run lint` and fix all issues
- [ ] Review all code changes since last version
- [ ] Test extension manually in clean VS Code instance
- [ ] Update CHANGELOG.md with security fixes
- [ ] Bump version appropriately (semver)

### 2. Package Inspection
```bash
# Package extension
npm run package

# Inspect contents
unzip -l typora-markdown-editor-*.vsix

# Verify only necessary files are included
```

### 3. .vscodeignore Configuration
**Ensure these are excluded**:
```
.vscode/**
.vscode-test/**
test/**
src/**
node_modules/**
coverage/**
*.vsix
.gitignore
tsconfig.json
jest.config.js
```

**Why**:
- Smaller package size
- Don't expose source code unnecessarily
- Don't include test files or dev dependencies

## Monitoring and Maintenance

### 1. Regular Security Reviews
**Schedule**:
- Weekly: Run `npm audit`
- Monthly: Review dependencies with `npm outdated`
- Before each release: Full security review

### 2. GitHub Security Features (If Using GitHub)
**Enable**:
- Dependabot alerts
- Dependabot security updates
- Code scanning (optional)

**Configuration** (.github/dependabot.yml):
```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 5
```

## Tools and Commands Reference

### Security Commands
```bash
# Audit dependencies
npm audit
npm audit --json
npm audit fix

# Update dependencies
npm outdated
npm update

# Linting
npm run lint
npm run lint:fix

# Testing
npm test
npm test -- --coverage

# Type checking
tsc --noEmit

# Package inspection
npm run package
unzip -l *.vsix
```

### Recommended Tools
- **npm audit**: Built-in vulnerability scanner
- **ESLint**: JavaScript/TypeScript linter
- **eslint-plugin-security**: Security-focused ESLint rules
- **TypeScript**: Type safety and compile-time checks
- **Jest**: Testing framework with coverage
- **husky**: Git hooks for pre-commit checks (optional)

## Quick Security Checklist

### Before Each Commit
- [ ] Run `npm run lint`
- [ ] Run `npm test`
- [ ] Review your changes for security issues

### Before Each Release
- [ ] Run `npm audit` and fix all issues
- [ ] Run `npm outdated` and update dependencies
- [ ] Run full test suite with coverage
- [ ] Test extension manually
- [ ] Review CHANGELOG.md
- [ ] Inspect packaged .vsix file

### Monthly Maintenance
- [ ] Review all dependencies
- [ ] Update dev dependencies
- [ ] Check for new security advisories
- [ ] Review and update this security document

## Resources

- [npm Security Best Practices](https://docs.npmjs.com/security-best-practices)
- [VS Code Extension Security](https://code.visualstudio.com/api/references/extension-manifest#security)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [OWASP Secure Coding Practices](https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/)
- [TypeScript Handbook - Strict Mode](https://www.typescriptlang.org/tsconfig#strict)
