Feature: Platform Detection and Path Resolution
  As a developer
  I want the extension to detect the operating system
  So that it can use the correct Typora executable path

  Scenario: Windows platform is detected
    Given the process platform is "win32"
    When the platform detector gets the current platform
    Then the platform should be "Windows"

  Scenario: macOS platform is detected
    Given the process platform is "darwin"
    When the platform detector gets the current platform
    Then the platform should be "MacOS"

  Scenario: Linux platform is detected
    Given the process platform is "linux"
    When the platform detector gets the current platform
    Then the platform should be "Linux"

  Scenario: Windows default paths are provided
    Given the platform is "Windows"
    When the platform detector gets default Typora paths
    Then the paths should include "C:\\Program Files\\Typora\\Typora.exe"
    And the paths should include a local app data path

  Scenario: macOS default paths are provided
    Given the platform is "MacOS"
    When the platform detector gets default Typora paths
    Then the paths should include "/Applications/Typora.app"

  Scenario: Linux default paths are provided
    Given the platform is "Linux"
    When the platform detector gets default Typora paths
    Then the paths should include "/usr/bin/typora"
    And the paths should include "/usr/local/bin/typora"
    And the paths should include a home directory path

  Scenario: Windows platform handler finds Typora executable in default location
    Given the platform is "Windows"
    And a Windows platform handler
    And Typora exists at "C:\\Program Files\\Typora\\Typora.exe"
    When the handler searches for Typora executable
    Then the executable path should be "C:\\Program Files\\Typora\\Typora.exe"

  Scenario: macOS platform handler finds Typora executable in default location
    Given the platform is "MacOS"
    And a macOS platform handler
    And Typora exists at "/Applications/Typora.app"
    When the handler searches for Typora executable
    Then the executable path should be "/Applications/Typora.app"

  Scenario: Linux platform handler finds Typora executable in default location
    Given the platform is "Linux"
    And a Linux platform handler
    And Typora exists at "/usr/bin/typora"
    When the handler searches for Typora executable
    Then the executable path should be "/usr/bin/typora"

  Scenario: Platform handler uses custom path when provided
    Given the platform is "Linux"
    And a Linux platform handler
    And Typora exists at "/custom/path/typora"
    When the handler searches for Typora executable with custom path "/custom/path/typora"
    Then the executable path should be "/custom/path/typora"

  Scenario: Platform handler returns undefined when Typora is not found
    Given the platform is "Linux"
    And a Linux platform handler
    And Typora does not exist in any default location
    When the handler searches for Typora executable
    Then the executable path should be undefined

  Scenario: Windows platform handler launches Typora with file path
    Given the platform is "Windows"
    And a Windows platform handler
    When the handler launches Typora at "C:\\Program Files\\Typora\\Typora.exe" with file "C:\\test.md"
    Then Typora should be launched successfully

  Scenario: macOS platform handler launches Typora with file path
    Given the platform is "MacOS"
    And a macOS platform handler
    When the handler launches Typora at "/Applications/Typora.app" with file "/test.md"
    Then Typora should be launched successfully

  Scenario: Linux platform handler launches Typora with file path
    Given the platform is "Linux"
    And a Linux platform handler
    When the handler launches Typora at "/usr/bin/typora" with file "/test.md"
    Then Typora should be launched successfully
