# Design Document: GitHub Actions CI/CD Pipeline

## Overview

This feature adds a GitHub Actions CI/CD pipeline for the typora-markdown-editor VS Code extension. The pipeline automates building, testing (unit + integration), and packaging the extension on every push and pull request targeting the `main` branch, as well as on pushes to `feature/*` branches.

The pipeline runs across multiple operating systems (Ubuntu, macOS, Windows) to ensure cross-platform compatibility, since the extension interacts with platform-specific Typora executable paths. Integration tests on Linux require `xvfb-run` to provide a virtual display for the Electron-based VS Code test runner.

## Architecture

```mermaid
graph TD
    subgraph "Triggers"
        A[Push to main] --> D[CI Pipeline]
        B[Push to feature/*] --> D
        C[PR to main] --> D
    end

    subgraph "CI Pipeline"
        D --> E[Build Job]
        E --> F{Build OK?}
        F -->|Yes| G[Unit Test Job]
        F -->|Yes| H[Integration Test Job]
        F -->|No| X[Fail]
        G --> I{Tests Pass?}
        H --> J{Tests Pass?}
        I -->|Yes| K[Package Job]
        J -->|Yes| K
        I -->|No| X
        J -->|No| X
        K --> L[Upload VSIX Artifact]
    end
```

### Pipeline Sequence

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant GH as GitHub
    participant CI as CI Runner
    participant NPM as npm Registry
    participant Art as GitHub Artifacts

    Dev->>GH: Push commit / Open PR
    GH->>CI: Trigger workflow
    CI->>NPM: npm ci (install deps)
    CI->>CI: npm run compile (tsc)
    CI->>CI: npm test (Jest unit tests)
    CI->>CI: npm run test:integration:ci[:linux] (VS Code integration tests)
    CI->>CI: npx vsce package (build VSIX)
    CI->>Art: Upload .vsix artifact
    Art-->>GH: Artifact available on run
    GH-->>Dev: Status check result
```

## Components and Interfaces

### Component 1: Workflow File

**Purpose**: Defines the entire CI/CD pipeline as a GitHub Actions workflow YAML file.

**Location**: `.github/workflows/ci.yml`

**Responsibilities**:
- Define trigger events (push, pull_request)
- Define branch filters (main, feature/*)
- Orchestrate jobs and their dependencies
- Configure environment matrix (OS, Node version)

### Component 2: Build Step

**Purpose**: Installs dependencies and compiles TypeScript source to JavaScript.

**Interface**:
- Input: Source code checkout
- Commands: `npm ci`, `npm run compile`
- Output: Compiled JS in `out/` directory

**Responsibilities**:
- Install exact dependency versions from lockfile
- Compile TypeScript with `tsc -p ./`
- Fail fast on compilation errors

### Component 3: Unit Test Step

**Purpose**: Runs Jest-based unit tests with coverage reporting.

**Interface**:
- Input: Compiled project
- Command: `npm test`
- Output: Test results, coverage report

**Responsibilities**:
- Execute all Jest unit tests (including BDD step definitions)
- Enforce coverage thresholds (80% branches, functions, lines, statements)
- Report test results

### Component 4: Integration Test Step

**Purpose**: Runs Electron-based VS Code integration tests using `@vscode/test-cli`.

**Interface**:
- Input: Compiled project, cached `.vscode-test/` directory
- Command (Linux): `npm run test:integration:ci:linux` (uses `xvfb-run`)
- Command (macOS/Windows): `npm run test:integration:ci`
- Output: JUnit test results (via `--reporter=junit`)

**Responsibilities**:
- Cache and restore `.vscode-test/` directory to speed up VS Code download
- Use `xvfb-run` on Linux for headless display
- Apply 60-second timeout for test stability
- Run integration tests against stable VS Code version

### Component 5: Package Step

**Purpose**: Packages the extension into a distributable `.vsix` file.

**Interface**:
- Input: Compiled and tested project
- Command: `npx vsce package`
- Output: `typora-markdown-editor-*.vsix` artifact

**Responsibilities**:
- Build the VSIX package only after all tests pass
- Upload the VSIX as a GitHub Actions artifact for download

## Data Models

### Workflow Configuration Model

```yaml
Trigger:
  push:
    branches: [main, feature/*]
  pull_request:
    branches: [main]

Strategy Matrix:
  os: [ubuntu-latest, macos-latest, windows-latest]
  node-version: [18]

Cache Configuration:
  key: vscode-test-{os}-{hash of .vscode-test.mjs}
  path: .vscode-test/

Artifact:
  name: vsix-package
  path: "*.vsix"
  retention-days: 30
```

### Job Dependency Model

```mermaid
graph LR
    build[build] --> unit[unit-test]
    build --> integration[integration-test]
    unit --> package[package]
    integration --> package
```

## Error Handling

### Error Scenario 1: Compilation Failure

**Condition**: TypeScript compilation errors in `npm run compile`
**Response**: Build step fails, all downstream jobs are skipped
**Recovery**: Developer fixes type errors and pushes again

### Error Scenario 2: Unit Test Failure

**Condition**: Jest tests fail or coverage drops below 80% threshold
**Response**: Unit test job fails, package job is skipped
**Recovery**: Developer fixes failing tests or improves coverage

### Error Scenario 3: Integration Test Timeout

**Condition**: VS Code integration tests exceed 60-second timeout
**Response**: Integration test job fails with timeout error
**Recovery**: Developer investigates slow tests; CI retries may help for flaky cases

### Error Scenario 4: xvfb-run Failure on Linux

**Condition**: Virtual framebuffer fails to start on Ubuntu runner
**Response**: Integration test job fails on Linux matrix entry
**Recovery**: Retry the job; if persistent, check xvfb package availability on runner image

### Error Scenario 5: VSCE Package Failure

**Condition**: `vsce package` fails (e.g., missing required fields in package.json)
**Response**: Package job fails, no artifact uploaded
**Recovery**: Developer fixes package.json metadata and pushes again

## Testing Strategy

### Unit Testing Approach

Unit tests run via Jest (`npm test`) and cover all source modules in `src/`. The project uses `ts-jest` for TypeScript support and mocks the `vscode` module. Coverage thresholds are enforced at 80% for branches, functions, lines, and statements.

The CI pipeline runs unit tests on all three OS platforms to catch any platform-specific logic issues (e.g., path handling in `platformDetector.ts` and `platformHandlers.ts`).

### Integration Testing Approach

Integration tests use `@vscode/test-cli` and `@vscode/test-electron` to launch a real VS Code instance and exercise the extension end-to-end. On Linux CI, `xvfb-run -a` provides a virtual display since there's no physical screen.

The `.vscode-test/` directory (which contains the downloaded VS Code binary) is cached between runs to avoid re-downloading ~200MB each time.

Key CI-specific considerations:
- `--timeout 60000` prevents hanging tests from blocking the pipeline
- `--reporter=junit` produces machine-readable test output
- `--disable-extensions` and `--disable-gpu` launch args (from `.vscode-test.mjs`) ensure clean, fast test runs

### Pipeline Validation

The pipeline itself should be validated by:
- Successful runs on all three OS matrix entries
- Artifact upload producing a valid `.vsix` file
- Status checks passing on PRs before merge

## Performance Considerations

- **Dependency caching**: `npm ci` with GitHub Actions cache for `node_modules` reduces install time
- **VS Code binary caching**: `.vscode-test/` cache avoids re-downloading VS Code on each run (~200MB)
- **Parallel jobs**: Unit tests and integration tests run in parallel after the build step
- **Matrix strategy**: All OS variants run concurrently
- **`fail-fast: false`**: Consider disabling fail-fast so all matrix entries complete even if one fails, giving full cross-platform visibility

## Security Considerations

- Use `npm ci` (not `npm install`) to ensure reproducible builds from lockfile
- Pin GitHub Actions to specific versions (e.g., `actions/checkout@v4`) to avoid supply chain attacks
- No secrets are required for the CI pipeline (no publishing step)
- The `vsce package` step only builds locally; publishing would require a PAT stored as a GitHub secret (out of scope for this feature)

## Dependencies

- **GitHub Actions runners**: `ubuntu-latest`, `macos-latest`, `windows-latest`
- **Node.js 18**: Runtime for building and testing
- **actions/checkout@v4**: Repository checkout
- **actions/setup-node@v4**: Node.js setup with caching
- **actions/cache@v4**: Caching `.vscode-test/` directory
- **actions/upload-artifact@v4**: Uploading VSIX package
- **xvfb**: Virtual framebuffer (pre-installed on Ubuntu runners)
- **@vscode/vsce**: Extension packaging tool (devDependency)
