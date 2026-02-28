Feature: Language Mode Recognition Property Test
  As a developer
  I want to ensure the extension recognizes files with markdown language mode
  So that any file with markdown language mode can be opened in Typora

  # Property 5: Language Mode Recognition
  # Validates: Requirements 4.3
  # For any file with the markdown language mode set in VS Code (regardless of file extension),
  # the extension should recognize it as a markdown file and enable all functionality.

  Scenario: Files with markdown language mode are recognized regardless of extension
    Given 100+ randomly generated files with markdown language mode
    And the files have various non-standard extensions
    When the file validator checks each file type
    Then all files should be recognized as markdown
    And the extension functionality should be enabled for all files
