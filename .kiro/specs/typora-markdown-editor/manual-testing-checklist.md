# Manual Testing Checklist

## Pre-Testing Setup

### Environment Preparation
- [ ] Install Typora on the test system
- [ ] Install VS Code 1.75.0 or higher
- [ ] Install the extension from VSIX package
- [ ] Restart VS Code after installation

### Test Files Preparation
- [ ] Create test markdown files with `.md` extension
- [ ] Create test markdown files with `.markdown` extension
- [ ] Create test files with other extensions (`.txt`, `.js`, `.css`)
- [ ] Create an untitled document

---

## Core Functionality Tests

### Test 1: Button Visibility
**Requirement**: 2.1, 2.2

- [ ] Open a `.md` file
  - [ ] Verify button appears in editor toolbar
  - [ ] Verify button has "Open in Typora" tooltip
  - [ ] Verify button icon is visible

- [ ] Open a `.markdown` file
  - [ ] Verify button appears in editor toolbar

- [ ] Open a non-markdown file (e.g., `.txt`)
  - [ ] Verify button does NOT appear in editor toolbar

- [ ] Switch between markdown and non-markdown files
  - [ ] Verify button appears/disappears correctly

### Test 2: Open File via Button
**Requirement**: 1.1

- [ ] Open a saved `.md` file
- [ ] Click the "Open in Typora" button
  - [ ] Verify Typora launches
  - [ ] Verify the correct file opens in Typora
  - [ ] Verify file content matches VS Code content

- [ ] Repeat with `.markdown` file
  - [ ] Verify same behavior

### Test 3: Keyboard Shortcut
**Requirement**: 3.1, 3.2

- [ ] Open a markdown file
- [ ] Press `Ctrl+Shift+T` (Windows/Linux) or `Cmd+Shift+T` (macOS)
  - [ ] Verify Typora launches
  - [ ] Verify the correct file opens

- [ ] Open a non-markdown file
- [ ] Press the keyboard shortcut
  - [ ] Verify error message: "This command only works with markdown files"
  - [ ] Verify Typora does NOT launch

### Test 4: Unsaved Changes Handling
**Requirement**: 5.1, 5.2, 5.3, 5.4

#### Test 4a: Save Action
- [ ] Open a markdown file
- [ ] Make changes without saving
- [ ] Click "Open in Typora" button
  - [ ] Verify prompt appears with Save/Discard/Cancel options
- [ ] Click "Save"
  - [ ] Verify file is saved in VS Code
  - [ ] Verify Typora launches with saved content

#### Test 4b: Discard Action
- [ ] Open a markdown file
- [ ] Make changes without saving
- [ ] Click "Open in Typora" button
- [ ] Click "Discard"
  - [ ] Verify Typora launches with last saved version
  - [ ] Verify unsaved changes remain in VS Code

#### Test 4c: Cancel Action
- [ ] Open a markdown file
- [ ] Make changes without saving
- [ ] Click "Open in Typora" button
- [ ] Click "Cancel"
  - [ ] Verify Typora does NOT launch
  - [ ] Verify unsaved changes remain in VS Code

### Test 5: Untitled Documents
**Requirement**: File Path Error

- [ ] Create a new untitled document
- [ ] Set language mode to Markdown
- [ ] Try to open in Typora
  - [ ] Verify error message: "Please save the file before opening in Typora"
  - [ ] Verify Typora does NOT launch

### Test 6: Language Mode Recognition
**Requirement**: 4.3

- [ ] Create a file with non-markdown extension (e.g., `test.txt`)
- [ ] Change language mode to "Markdown" via status bar
  - [ ] Verify button appears
- [ ] Try to open in Typora
  - [ ] Verify Typora launches successfully

---

## Configuration Tests

### Test 7: Show Editor Button Setting
**Requirement**: 7.2, 7.4

- [ ] Open Settings (`Ctrl+,` or `Cmd+,`)
- [ ] Search for "Typora Markdown Editor"
- [ ] Disable "Show Editor Button"
  - [ ] Open a markdown file
  - [ ] Verify button does NOT appear
  - [ ] Press keyboard shortcut
  - [ ] Verify Typora still launches (shortcut still works)

- [ ] Re-enable "Show Editor Button"
  - [ ] Verify button reappears

### Test 8: Custom Typora Path
**Requirement**: 7.1, 7.3

- [ ] Open Settings
- [ ] Set custom Typora path to a valid location
- [ ] Open a markdown file
- [ ] Click "Open in Typora"
  - [ ] Verify Typora launches from custom path

- [ ] Set custom path to invalid location
- [ ] Try to open in Typora
  - [ ] Verify error message about Typora not found
  - [ ] Verify "Open Settings" action button appears

---

## Error Handling Tests

### Test 9: Typora Not Installed
**Requirement**: 1.3

- [ ] Temporarily rename or move Typora executable
- [ ] Try to open a markdown file in Typora
  - [ ] Verify error notification appears
  - [ ] Verify message indicates Typora is not found
  - [ ] Verify "Open Settings" button is present
- [ ] Click "Open Settings" button
  - [ ] Verify settings open to extension section
- [ ] Restore Typora executable

### Test 10: Error Logging
**Requirement**: Error Logging

- [ ] Trigger an error (e.g., Typora not found)
- [ ] Open Output panel (`View > Output`)
- [ ] Select "Typora Markdown Editor" from dropdown
  - [ ] Verify error is logged with timestamp
  - [ ] Verify error includes context information
  - [ ] Verify log is readable and formatted

---

## Platform-Specific Tests

### Windows Tests
- [ ] Verify button appears correctly
- [ ] Verify Typora launches via file association
- [ ] Test with Typora in default location
- [ ] Test with custom Typora path
- [ ] Verify keyboard shortcut works (`Ctrl+Shift+T`)

### macOS Tests
- [ ] Verify button appears correctly
- [ ] Verify Typora launches via `open -a typora`
- [ ] Test with Typora in `/Applications`
- [ ] Test with custom Typora path
- [ ] Verify keyboard shortcut works (`Cmd+Shift+T`)

### Linux Tests
- [ ] Verify button appears correctly
- [ ] Verify Typora launches via PATH
- [ ] Test with Typora in standard locations
- [ ] Test with custom Typora path
- [ ] Verify keyboard shortcut works (`Ctrl+Shift+T`)

---

## Edge Cases

### Test 11: File Paths with Special Characters
- [ ] Create markdown file with spaces in name: `test file.md`
- [ ] Create markdown file with special chars: `test (copy).md`
- [ ] Open each in Typora
  - [ ] Verify files open correctly

### Test 12: Very Long File Paths
- [ ] Create markdown file in deeply nested directory
- [ ] Open in Typora
  - [ ] Verify file opens correctly

### Test 13: Network Drive (if applicable)
- [ ] Create markdown file on network drive
- [ ] Open in Typora
  - [ ] Verify file opens correctly

### Test 14: Multiple Files
- [ ] Open multiple markdown files in different tabs
- [ ] Switch between tabs
  - [ ] Verify button visibility updates correctly
- [ ] Open each file in Typora
  - [ ] Verify correct file opens each time

### Test 15: Workspace vs Single File
- [ ] Test with a workspace open
  - [ ] Verify relative paths work correctly
- [ ] Test with single file (no workspace)
  - [ ] Verify absolute paths work correctly

---

## User Experience Tests

### Test 16: Extension Activation
- [ ] Start VS Code with no files open
- [ ] Open a markdown file
  - [ ] Verify extension activates (button appears)
  - [ ] Verify no noticeable delay

### Test 17: Performance
- [ ] Open large markdown file (>1MB)
- [ ] Click "Open in Typora"
  - [ ] Verify Typora launches without delay
  - [ ] Verify VS Code remains responsive

### Test 18: Command Palette
- [ ] Open Command Palette (`Ctrl+Shift+P` or `Cmd+Shift+P`)
- [ ] Search for "Open in Typora"
  - [ ] Verify command appears
- [ ] Execute command
  - [ ] Verify Typora launches

---

## Regression Tests

### Test 19: After Configuration Change
- [ ] Change a setting
- [ ] Verify extension continues to work correctly
- [ ] Restart VS Code
- [ ] Verify settings persist

### Test 20: After VS Code Restart
- [ ] Use extension successfully
- [ ] Restart VS Code
- [ ] Verify extension still works
- [ ] Verify settings are preserved

---

## Documentation Tests

### Test 21: README Accuracy
- [ ] Follow installation instructions
  - [ ] Verify they are accurate and complete
- [ ] Follow usage instructions
  - [ ] Verify they match actual behavior
- [ ] Check configuration examples
  - [ ] Verify they work as documented

### Test 22: Error Messages
- [ ] Trigger each error scenario
- [ ] Verify error messages are:
  - [ ] Clear and understandable
  - [ ] Actionable (provide next steps)
  - [ ] Consistent in tone and format

---

## Test Results Summary

### Platform: _______________
### Tester: _______________
### Date: _______________

**Total Tests**: 22 test scenarios
**Tests Passed**: ___ / 22
**Tests Failed**: ___ / 22
**Blockers Found**: ___

### Critical Issues
(List any critical issues that would prevent release)

### Non-Critical Issues
(List any minor issues or improvements)

### Notes
(Additional observations or comments)

---

## Sign-Off

- [ ] All critical tests passed
- [ ] All blockers resolved
- [ ] Documentation reviewed and accurate
- [ ] Extension ready for release

**Tester Signature**: _______________
**Date**: _______________
