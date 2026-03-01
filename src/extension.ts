import * as vscode from 'vscode';
import { MarkdownFileValidator } from './fileValidator';
import { ConfigurationManager } from './configurationManager';
import { PlatformDetector } from './platformDetector';
import { PlatformAwareTyporaLauncher } from './typoraLauncher';
import { UnsavedChangesHandler } from './unsavedChangesHandler';
import { OpenInTyporaCommand } from './commandHandler';
import { TyporaEditorButton } from './editorButtonProvider';

// ========================================
// Constants
// ========================================

/**
 * Extension constants
 */
const EXTENSION_NAME = 'Typora Markdown Editor';
const COMMAND_ID = 'typora-markdown-editor.openInTypora';
const OUTPUT_CHANNEL_NAME = 'Typora Markdown Editor';

/**
 * Extension output channel for logging
 */
let outputChannel: vscode.OutputChannel;

/**
 * Extension API interface
 * This is the public API exposed by the extension
 */
export interface TyporaMarkdownEditorAPI {
  /**
   * Extension version
   */
  version: string;
  
  /**
   * Extension name
   */
  name: string;
  
  /**
   * Check if the extension is ready
   */
  isReady: boolean;
}

/**
 * Activates the Typora Markdown Editor extension
 * 
 * This function is called when the extension is activated by VS Code.
 * Activation occurs when:
 * - A markdown file is opened (onLanguage:markdown)
 * - The "Open in Typora" command is invoked (onCommand:typora-markdown-editor.openInTypora)
 * 
 * The activation process:
 * 1. Creates the output channel for logging
 * 2. Instantiates all components with dependency injection
 * 3. Registers the "Open in Typora" command
 * 4. Registers editor change listeners for button visibility
 * 5. Registers configuration change listeners
 * 6. Adds all disposables to context.subscriptions for cleanup
 * 
 * @param context The extension context provided by VS Code
 * @returns The extension API
 */
export function activate(context: vscode.ExtensionContext): TyporaMarkdownEditorAPI {
  try {
    // Log activation start
    logActivationStart();

    // Step 1: Create output channel
    outputChannel = createOutputChannel();
    context.subscriptions.push(outputChannel);
    logComponentInitialized('Output Channel');

    // Step 2: Instantiate all components with dependency injection
    const components = initializeComponents();
    logComponentInitialized('All Components');

    // Step 3: Register the "Open in Typora" command
    const commandDisposable = registerOpenInTyporaCommand(components.commandHandler);
    context.subscriptions.push(commandDisposable);
    logComponentInitialized('Command Registration');

    // Step 4: Register editor change listener for button visibility
    const editorChangeDisposable = registerEditorChangeListener(components.editorButtonProvider);
    context.subscriptions.push(editorChangeDisposable);
    logComponentInitialized('Editor Change Listener');

    // Step 5: Register configuration change listener
    const configChangeDisposable = registerConfigurationChangeListener(
      components.configManager,
      components.editorButtonProvider
    );
    context.subscriptions.push(configChangeDisposable);
    logComponentInitialized('Configuration Change Listener');

    // Step 6: Add editor button provider to subscriptions for cleanup
    context.subscriptions.push(components.editorButtonProvider);

    // Update initial button visibility
    updateInitialButtonVisibility(components.editorButtonProvider);

    // Log activation completion
    logActivationComplete();

    // Return the extension API
    return {
      version: '0.1.0',
      name: EXTENSION_NAME,
      isReady: true
    };

  } catch (error: any) {
    // Handle activation errors gracefully
    handleActivationError(error);
    
    // Return a minimal API even on error
    return {
      version: '0.1.0',
      name: EXTENSION_NAME,
      isReady: false
    };
  }
}

/**
 * Deactivates the Typora Markdown Editor extension
 * 
 * This function is called when the extension is deactivated by VS Code.
 * All disposables registered in context.subscriptions are automatically
 * disposed by VS Code, so no manual cleanup is needed here.
 */
export function deactivate() {
  // All disposables are automatically cleaned up by VS Code
  // via context.subscriptions
  logDeactivation();
}

// ========================================
// Component Initialization
// ========================================

/**
 * Interface for all initialized components
 */
interface ExtensionComponents {
  fileValidator: MarkdownFileValidator;
  configManager: ConfigurationManager;
  platformDetector: PlatformDetector;
  typoraLauncher: PlatformAwareTyporaLauncher;
  unsavedChangesHandler: UnsavedChangesHandler;
  commandHandler: OpenInTyporaCommand;
  editorButtonProvider: TyporaEditorButton;
}

/**
 * Initializes all extension components with dependency injection
 * 
 * Components are instantiated in dependency order:
 * 1. FileValidator (no dependencies)
 * 2. ConfigurationManager (no dependencies)
 * 3. PlatformDetector (no dependencies)
 * 4. UnsavedChangesHandler (no dependencies)
 * 5. TyporaLauncher (depends on PlatformDetector, ConfigurationManager)
 * 6. CommandHandler (depends on FileValidator, UnsavedChangesHandler, TyporaLauncher)
 * 7. EditorButtonProvider (depends on FileValidator, ConfigurationManager)
 * 
 * @returns Object containing all initialized components
 */
function initializeComponents(): ExtensionComponents {
  // Initialize components with no dependencies
  const fileValidator = new MarkdownFileValidator();
  const configManager = new ConfigurationManager();
  const platformDetector = new PlatformDetector();
  const unsavedChangesHandler = new UnsavedChangesHandler();

  // Initialize TyporaLauncher with dependencies
  const typoraLauncher = new PlatformAwareTyporaLauncher(
    platformDetector,
    configManager
  );

  // Initialize CommandHandler with dependencies
  const commandHandler = new OpenInTyporaCommand(
    fileValidator,
    unsavedChangesHandler,
    typoraLauncher
  );

  // Initialize EditorButtonProvider with dependencies
  const editorButtonProvider = new TyporaEditorButton(
    fileValidator,
    configManager
  );

  return {
    fileValidator,
    configManager,
    platformDetector,
    typoraLauncher,
    unsavedChangesHandler,
    commandHandler,
    editorButtonProvider
  };
}

// ========================================
// Command Registration
// ========================================

/**
 * Registers the "Open in Typora" command
 * 
 * @param commandHandler The command handler to execute when command is invoked
 * @returns Disposable for the command registration
 */
function registerOpenInTyporaCommand(commandHandler: OpenInTyporaCommand): vscode.Disposable {
  return vscode.commands.registerCommand(
    COMMAND_ID,
    () => commandHandler.executeOpenInTypora()
  );
}

// ========================================
// Listener Registration
// ========================================

/**
 * Registers a listener for editor changes
 * Updates button visibility when the active editor changes
 * 
 * @param editorButtonProvider The button provider to update
 * @returns Disposable for the listener
 */
function registerEditorChangeListener(editorButtonProvider: TyporaEditorButton): vscode.Disposable {
  return vscode.window.onDidChangeActiveTextEditor((editor) => {
    editorButtonProvider.updateButtonVisibility(editor);
  });
}

/**
 * Registers a listener for configuration changes
 * Updates button visibility when configuration changes
 * 
 * @param configManager The configuration manager
 * @param editorButtonProvider The button provider to update
 * @returns Disposable for the listener
 */
function registerConfigurationChangeListener(
  configManager: ConfigurationManager,
  editorButtonProvider: TyporaEditorButton
): vscode.Disposable {
  return configManager.onConfigurationChanged(() => {
    const editor = vscode.window.activeTextEditor;
    editorButtonProvider.updateButtonVisibility(editor);
  });
}

/**
 * Updates the initial button visibility based on the current active editor
 * 
 * @param editorButtonProvider The button provider to update
 */
function updateInitialButtonVisibility(editorButtonProvider: TyporaEditorButton): void {
  const editor = vscode.window.activeTextEditor;
  editorButtonProvider.updateButtonVisibility(editor);
}

// ========================================
// Output Channel Management
// ========================================

/**
 * Creates the extension output channel for logging
 * 
 * @returns The created output channel
 */
function createOutputChannel(): vscode.OutputChannel {
  return vscode.window.createOutputChannel(OUTPUT_CHANNEL_NAME);
}

// ========================================
// Logging Functions
// ========================================

/**
 * Logs the activation start
 */
function logActivationStart(): void {
  console.log(`[${EXTENSION_NAME}] Activation started`);
}

/**
 * Logs when a component is initialized
 * 
 * @param componentName The name of the component
 */
function logComponentInitialized(componentName: string): void {
  console.log(`[${EXTENSION_NAME}] ${componentName} initialized`);
}

/**
 * Logs the activation completion
 */
function logActivationComplete(): void {
  console.log(`[${EXTENSION_NAME}] Activation completed successfully`);
  if (outputChannel) {
    outputChannel.appendLine(`[${getTimestamp()}] Extension activated successfully`);
  }
}

/**
 * Logs the deactivation
 */
function logDeactivation(): void {
  console.log(`[${EXTENSION_NAME}] Extension deactivated`);
  if (outputChannel) {
    outputChannel.appendLine(`[${getTimestamp()}] Extension deactivated`);
  }
}

/**
 * Gets the current timestamp for logging
 * 
 * @returns Formatted timestamp string
 */
function getTimestamp(): string {
  return new Date().toLocaleTimeString();
}

// ========================================
// Error Handling
// ========================================

/**
 * Handles errors that occur during activation
 * 
 * @param error The error that occurred
 */
function handleActivationError(error: any): void {
  const errorMessage = `Failed to activate ${EXTENSION_NAME}: ${error.message}`;
  
  // Log to console
  console.error(`[${EXTENSION_NAME}] Activation error:`, error);
  
  // Log to output channel if available
  if (outputChannel) {
    outputChannel.appendLine(`[${getTimestamp()}] ACTIVATION_ERROR`);
    outputChannel.appendLine(`Message: ${errorMessage}`);
    if (error.stack) {
      outputChannel.appendLine(`Stack: ${error.stack}`);
    }
    outputChannel.appendLine('');
  }
  
  // Show error message to user
  vscode.window.showErrorMessage(
    `Failed to activate ${EXTENSION_NAME} extension. Check the output channel for details.`
  );
}
