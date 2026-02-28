Feature: Absolute Path Conversion Property Test
  As a developer
  I want to ensure the extension converts all file paths to absolute form
  So that Typora receives correct absolute paths regardless of input format

  # Property 2: Absolute Path Conversion
  # Validates: Requirements 1.4
  # For any file path (relative, workspace-relative, or absolute), when launching Typora,
  # the extension should convert and pass the path as an absolute file system path.

  Scenario: All file paths are converted to absolute form before launching Typora
    Given 100+ randomly generated file paths of various types
    And the paths include relative paths, workspace-relative paths, and absolute paths
    When the extension launches Typora with each path
    Then all paths should be converted to absolute file system paths
    And Typora should receive only absolute paths for all test cases
