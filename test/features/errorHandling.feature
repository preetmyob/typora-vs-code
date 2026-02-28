Feature: Error Handling and User Notifications
  As a developer
  I want clear error messages when things go wrong
  So that I can understand and resolve issues quickly

  Background:
    Given the Typora extension is activated

  # Requirement 1.3: Typora Not Found Error
  Scenario: Display error when Typora is not installed
    Given a markdown file "test.md" is open in the editor
    And Typora is not installed on the system
    And no custom Typora path is configured
    When the user triggers the open-in-Typora command
    Then an error notification should be displayed
    And the error message should indicate "Typora not found"
    And the error message should suggest installing Typora or configuring a custom path
    And an action button to open settings should be provided
    And the error should be logged to the output channel
    And Typora should not be launched

  # Requirement 1.3: Typora Not Found with Custom Path
  Scenario: Display error when custom Typora path is invalid
    Given a markdown file "document.md" is open in the editor
    And a custom Typora path "/invalid/path/typora" is configured
    And the custom path does not exist
    And Typora is not installed in default locations
    When the user triggers the open-in-Typora command
    Then an error notification should be displayed
    And the error message should indicate "Typora not found"
    And the error should be logged with the invalid path details
    And an action button to open settings should be provided
    And Typora should not be launched

  # Requirement 3.3: Invalid File Type Error
  Scenario: Display error when attempting to open non-markdown file
    Given a file "script.js" with language mode "javascript" is open
    When the user triggers the open-in-Typora command
    Then an information message should be displayed
    And the message should indicate "This command only works with markdown files"
    And Typora should not be launched
    And no error should be logged

  # Requirement 3.3: Invalid File Type Error via Keyboard Shortcut
  Scenario: Display error when keyboard shortcut invoked on non-markdown file
    Given a file "styles.css" with language mode "css" is open
    When the user invokes the keyboard shortcut
    Then an information message should be displayed
    And the message should indicate "This command only works with markdown files"
    And Typora should not be launched

  # Requirement 1.3: Launch Process Failure Error
  Scenario: Display error when Typora process fails to start
    Given a markdown file "notes.md" is open in the editor
    And Typora is installed on the system
    And the Typora process fails to start
    When the user triggers the open-in-Typora command
    Then an error notification should be displayed
    And the error message should indicate "Failed to launch Typora"
    And the error message should suggest checking Typora installation
    And an action button to open settings should be provided
    And the error should be logged with error details
    And the error log should include the executable path
    And the error log should include the error message

  # Requirement 1.3: Launch Process Crash Error
  Scenario: Handle Typora process crash immediately after launch
    Given a markdown file "readme.md" is open in the editor
    And Typora is installed on the system
    And the Typora process crashes immediately after starting
    When the user triggers the open-in-Typora command
    Then an error notification should be displayed
    And the error message should indicate "Failed to launch Typora"
    And the error should be logged with crash details

  # Requirement 1.3: File Save Failure Error
  Scenario: Display error when file save operation fails
    Given a markdown file "protected.md" is open in the editor
    And the file has unsaved changes
    And the file cannot be saved due to permissions
    When the user triggers the open-in-Typora command
    And the user chooses to save changes from the prompt
    Then an error notification should be displayed
    And the error message should indicate "Failed to save file"
    And the error message should indicate cannot open in Typora
    And the error should be logged with save failure details
    And Typora should not be launched

  # Requirement 1.3: File Save Failure with Read-Only File
  Scenario: Display error when attempting to save read-only file
    Given a markdown file "readonly.md" is open in the editor
    And the file is marked as read-only
    And the file has unsaved changes
    When the user triggers the open-in-Typora command
    And the user chooses to save changes from the prompt
    Then an error notification should be displayed
    And the error message should indicate save failed
    And Typora should not be launched

  # Requirement 1.3: File Path Error for Untitled Documents
  Scenario: Display error when file has no path (untitled document)
    Given an untitled markdown document is open
    When the user triggers the open-in-Typora command
    Then an information message should be displayed
    And the message should indicate "Please save the file before opening in Typora"
    And Typora should not be launched
    And no error should be logged

  # Requirement 1.3: File Path Error for Non-File URI Schemes
  Scenario: Display error when file URI scheme is not 'file'
    Given a markdown document with URI scheme "untitled" is open
    When the user triggers the open-in-Typora command
    Then an information message should be displayed
    And the message should prompt the user to save the file first
    And Typora should not be launched

  # Requirement 1.3: Configuration Error with Invalid Custom Path
  Scenario: Handle invalid custom Typora path with fallback to defaults
    Given a markdown file "test.md" is open in the editor
    And a custom Typora path "/bad/path/typora" is configured
    And the custom path is not executable
    And Typora is installed in default locations
    When the user triggers the open-in-Typora command
    Then a warning notification should be displayed
    And the warning should indicate "Configured Typora path is invalid"
    And the warning should indicate "Checking default locations..."
    And Typora should be launched from the default location
    And the warning should be logged to the output channel

  # Requirement 1.3: Configuration Error with No Fallback Available
  Scenario: Handle invalid custom path with no fallback available
    Given a markdown file "test.md" is open in the editor
    And a custom Typora path "/bad/path/typora" is configured
    And the custom path is not executable
    And Typora is not installed in default locations
    When the user triggers the open-in-Typora command
    Then a warning notification should be displayed about invalid path
    And an error notification should be displayed about Typora not found
    And Typora should not be launched
    And both warnings and errors should be logged

  # Requirement 1.3: Error Logging with Timestamp
  Scenario: Log errors with timestamp and context information
    Given a markdown file "test.md" is open in the editor
    And Typora is not installed on the system
    When the user triggers the open-in-Typora command
    Then the error should be logged to the output channel
    And the log entry should include a timestamp
    And the log entry should include the error type "TYPORA_NOT_FOUND"
    And the log entry should include the error message
    And the log entry should include the file path context
    And the log entry should include the platform information
    And the log entry should include the configuration context

  # Requirement 1.3: Error Logging with Stack Trace for Unexpected Errors
  Scenario: Log unexpected errors with stack trace
    Given a markdown file "test.md" is open in the editor
    And an unexpected error occurs during command execution
    When the user triggers the open-in-Typora command
    Then the error should be logged to the output channel
    And the log entry should include a stack trace
    And the log entry should include context information
    And an error notification should be displayed

  # Requirement 1.3: Action Button Opens Settings
  Scenario: Action button in error notification opens extension settings
    Given a markdown file "test.md" is open in the editor
    And Typora is not installed on the system
    When the user triggers the open-in-Typora command
    And an error notification is displayed with an action button
    And the user clicks the "Open Settings" action button
    Then the VS Code settings should open
    And the extension settings section should be focused

  # Requirement 1.3: Multiple Error Types Logged Distinctly
  Scenario: Different error types are logged with distinct identifiers
    Given the extension encounters various error scenarios
    When a "Typora not found" error occurs
    Then the error type "TYPORA_NOT_FOUND" should be logged
    When an "Invalid file" error occurs
    Then the error type "INVALID_FILE" should be logged
    When a "Launch failed" error occurs
    Then the error type "LAUNCH_FAILED" should be logged
    When a "Save failed" error occurs
    Then the error type "SAVE_FAILED" should be logged

  # Requirement 1.3: Error Notification User Experience
  Scenario: Error notifications provide clear actionable guidance
    Given a markdown file "test.md" is open in the editor
    And Typora is not installed on the system
    When the user triggers the open-in-Typora command
    Then an error notification should be displayed
    And the notification should be clear and concise
    And the notification should explain what went wrong
    And the notification should provide actionable next steps
    And the notification should include an action button when appropriate

  # Requirement 1.3: Output Channel Accessibility
  Scenario: Users can access error logs via output channel
    Given the extension has logged errors
    When the user opens the Output panel
    And the user selects "Typora Markdown Editor" from the output channels
    Then all logged errors should be visible
    And each error should have a timestamp
    And each error should have context information
    And the logs should be formatted for readability

  # Edge Case: Empty File Path
  Scenario: Handle empty file path gracefully
    Given a markdown document with an empty file path is open
    When the user triggers the open-in-Typora command
    Then an information message should be displayed
    And the message should prompt the user to save the file first
    And Typora should not be launched

  # Edge Case: File Path with Special Characters
  Scenario: Handle file paths with special characters
    Given a markdown file "test (copy).md" with special characters is open
    And Typora is installed on the system
    When the user triggers the open-in-Typora command
    Then Typora should be launched successfully
    And the file path should be properly escaped
    And no error should occur

  # Edge Case: Very Long File Path
  Scenario: Handle very long file paths
    Given a markdown file with a very long path is open
    And Typora is installed on the system
    When the user triggers the open-in-Typora command
    Then Typora should be launched successfully
    And the full path should be passed correctly
    And no truncation should occur

  # Edge Case: Network Drive File Path
  Scenario: Handle file on network drive
    Given a markdown file on a network drive is open
    And Typora is installed on the system
    When the user triggers the open-in-Typora command
    Then Typora should be launched with the network path
    And the path should be in the correct format for the platform

  # Edge Case: Concurrent Error Scenarios
  Scenario: Handle multiple errors occurring simultaneously
    Given a markdown file "test.md" is open in the editor
    And the file has unsaved changes
    And the file cannot be saved
    And Typora is not installed
    When the user triggers the open-in-Typora command
    And the user chooses to save changes from the prompt
    Then the save error should be displayed first
    And the save error should be logged
    And Typora should not be launched
    And the Typora not found error should not be triggered

</content>
