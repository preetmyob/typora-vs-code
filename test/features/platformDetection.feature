Feature: Platform Detection and Command Resolution
  As a developer
  I want the extension to detect the operating system
  So that it can use the correct Typora launch command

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

  Scenario: Windows launch commands are provided
    Given the platform is "Windows"
    When the platform detector gets Typora launch commands
    Then the commands should include "start"
    And the commands should include "typora"

  Scenario: macOS launch commands are provided
    Given the platform is "MacOS"
    When the platform detector gets Typora launch commands
    Then the commands should include "open -a typora"
    And the commands should include "open"

  Scenario: Linux launch commands are provided
    Given the platform is "Linux"
    When the platform detector gets Typora launch commands
    Then the commands should include "typora"
