# Implementation Plan: GitHub Actions CI/CD Pipeline

## Overview

Create a GitHub Actions workflow that automates building, testing (unit + integration), and packaging the typora-markdown-editor VS Code extension. The pipeline runs on push/PR to `main` and push to `feature/*` branches, across Ubuntu, macOS, and Windows runners.

## Tasks

- [x] 1. Create the GitHub Actions workflow file with trigger configuration
  - [x] 1.1 Create `.github/workflows/ci.yml` with trigger events and branch filters
    - Create the directory structure `.github/workflows/`
    - Define `push` trigger for `main` and `feature/*` branches
    - Define `pull_request` trigger for `main` branch
    - Set workflow name to `CI`
    - _Requirements: 1.1, 1.2_

- [x] 2. Implement the build job
  - [x] 2.1 Define the build job with OS matrix strategy
    - Configure `strategy.matrix` with `os: [ubuntu-latest, macos-latest, windows-latest]` and `node-version: [18]`
    - Set `runs-on: ${{ matrix.os }}`
    - Set `fail-fast: false` for full cross-platform visibility
    - _Requirements: 2.1, 2.2, 2.3_

  - [x] 2.2 Add build steps: checkout, Node.js setup, dependency install, and compile
    - Use `actions/checkout@v4` to check out the repository
    - Use `actions/setup-node@v4` with `node-version: ${{ matrix.node-version }}` and `cache: 'npm'`
    - Run `npm ci` for reproducible dependency installation
    - Run `npm run compile` to compile TypeScript
    - _Requirements: 3.1, 3.2_

- [x] 3. Implement the unit test job
  - [x] 3.1 Define the unit-test job with build dependency and matrix strategy
    - Add `needs: build` to ensure build passes first
    - Reuse the same OS and Node.js matrix strategy
    - Include checkout, Node.js setup, and `npm ci` steps
    - _Requirements: 4.1, 2.1_

  - [x] 3.2 Add unit test execution step
    - Run `npm test` to execute Jest unit tests with coverage thresholds
    - _Requirements: 4.1, 4.2_

- [x] 4. Implement the integration test job
  - [x] 4.1 Define the integration-test job with build dependency and matrix strategy
    - Add `needs: build` to run in parallel with unit tests after build
    - Reuse the same OS and Node.js matrix strategy
    - Include checkout, Node.js setup, and `npm ci` steps
    - _Requirements: 5.1, 2.1_

  - [x] 4.2 Add VS Code test binary caching
    - Use `actions/cache@v4` to cache `.vscode-test/` directory
    - Set cache key to `vscode-test-${{ runner.os }}-${{ hashFiles('.vscode-test.mjs') }}`
    - _Requirements: 5.3_

  - [x] 4.3 Add platform-conditional integration test execution
    - On Linux (`runner.os == 'Linux'`): run `npm run test:integration:ci:linux` (uses `xvfb-run`)
    - On macOS/Windows: run `npm run test:integration:ci`
    - Use `if` conditions to select the correct command per platform
    - _Requirements: 5.1, 5.2_

- [x] 5. Checkpoint - Verify build, unit test, and integration test jobs
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement the package job
  - [x] 6.1 Define the package job with dependencies on both test jobs
    - Add `needs: [unit-test, integration-test]` so packaging only runs after all tests pass
    - Run on `ubuntu-latest` only (single platform for packaging)
    - Include checkout, Node.js setup, and `npm ci` steps
    - _Requirements: 6.1, 6.2_

  - [x] 6.2 Add VSIX packaging and artifact upload steps
    - Run `npx vsce package` to build the `.vsix` file
    - Use `actions/upload-artifact@v4` to upload `*.vsix` with name `vsix-package` and 30-day retention
    - _Requirements: 6.1, 6.3_

- [x] 7. Add npm scripts for CI if missing
  - Verify that `test:integration:ci` and `test:integration:ci:linux` scripts exist in `package.json`
  - Add or update scripts if needed to include `--reporter=junit` and `--timeout 60000` flags
  - Compile step should be included in CI integration test scripts
  - _Requirements: 5.1, 5.2_

- [x] 8. Final checkpoint - Validate complete workflow
  - Ensure all tests pass, ask the user if questions arise.
  - Verify the workflow YAML is valid and all job dependencies are correct
  - Confirm artifact upload configuration and cache keys are properly set

## Notes

- This feature is entirely CI/CD configuration (YAML + npm scripts), no application code changes
- All GitHub Actions are pinned to `@v4` for supply chain security
- No secrets are required since there is no publishing step
- The `fail-fast: false` matrix strategy ensures all OS results are visible even if one fails
- Integration tests use `xvfb-run` only on Linux for headless Electron display support
