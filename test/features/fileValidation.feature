Feature: Markdown File Recognition
  As a user
  I want the extension to recognize markdown files
  So that I can open them in Typora

  Scenario: File with .md extension is recognized
    Given a file with the extension ".md"
    When the file validator checks the file type
    Then the file should be recognized as markdown

  Scenario: File with .markdown extension is recognized
    Given a file with the extension ".markdown"
    When the file validator checks the file type
    Then the file should be recognized as markdown

  Scenario: File with markdown language mode is recognized
    Given a file with language mode "markdown"
    When the file validator checks the file type
    Then the file should be recognized as markdown

  Scenario: Non-markdown file is not recognized
    Given a file with the extension ".txt"
    When the file validator checks the file type
    Then the file should not be recognized as markdown

  Scenario: Untitled document without file scheme is handled
    Given an untitled document with no file URI
    When the file validator gets the active markdown file
    Then no file should be returned

  Scenario: Non-file URI is handled
    Given a document with URI scheme "untitled"
    When the file validator checks the file type
    Then the file should not be recognized as markdown
