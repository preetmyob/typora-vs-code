import * as vscode from 'vscode';
import { FileValidator } from './fileValidator';
import { IConfigurationManager } from './configurationManager';

/**
 * Interface for managing editor button visibility
 */
export interface EditorButtonProvider {
  /**
   * Updates the button visibility based on the active editor and configuration
   * @param editor The active text editor, or undefined if no editor is active
   */
  updateButtonVisibility(editor: vscode.TextEditor | undefined): void;
}

/**
 * Implementation of EditorButtonProvider for the Typora editor button
 * 
 * This class manages the visibility of the "Open in Typora" button in the editor toolbar.
 * The button is visible only when:
 * 1. The active editor contains a markdown file (checked via FileValidator)
 * 2. The showEditorButton configuration setting is enabled
 * 
 * The class automatically registers listeners for:
 * - Editor changes (to update visibility when switching files)
 * - Configuration changes (to update visibility when settings change)
 */
export class TyporaEditorButton implements EditorButtonProvider {
  private disposables: vscode.Disposable[] = [];

  /**
   * Creates a new TyporaEditorButton instance
   * @param fileValidator Validator for checking if files are markdown
   * @param configManager Manager for accessing extension configuration
   */
  constructor(
    private fileValidator: FileValidator,
    private configManager: IConfigurationManager
  ) {
    // Register editor change listener
    this.registerEditorChangeListener();
    
    // Register configuration change listener
    this.registerConfigurationChangeListener();
  }

  /**
   * Updates the button visibility based on the active editor and configuration
   * 
   * The button is visible only when both conditions are met:
   * 1. The active editor contains a markdown file
   * 2. The showEditorButton configuration setting is true
   * 
   * @param editor The active text editor, or undefined if no editor is active
   */
  updateButtonVisibility(editor: vscode.TextEditor | undefined): void {
    // If no editor is active, button should not be visible
    if (!editor) {
      return;
    }

    // Check if the file is markdown
    const isMarkdown = this.fileValidator.isMarkdownFile(editor.document);
    
    // Check if the button should be shown according to configuration
    const config = this.configManager.getConfiguration();
    const showButton = config.showEditorButton;
    
    // Button is visible only when both conditions are met
    // Note: Actual visibility is controlled by VS Code's "when" clause in package.json
    // This method ensures the conditions are properly evaluated
    const shouldBeVisible = isMarkdown && showButton;
    
    // The visibility is managed by VS Code's context system
    // We don't need to explicitly show/hide the button here
    // The "when" clause in package.json handles that based on:
    // - resourceLangId == markdown
    // - config.typora-markdown-editor.showEditorButton
  }

  /**
   * Registers a listener for editor changes
   * Updates button visibility whenever the active editor changes
   * @private
   */
  private registerEditorChangeListener(): void {
    const disposable = vscode.window.onDidChangeActiveTextEditor((editor) => {
      this.updateButtonVisibility(editor);
    });
    
    this.disposables.push(disposable);
  }

  /**
   * Registers a listener for configuration changes
   * Updates button visibility whenever the configuration changes
   * @private
   */
  private registerConfigurationChangeListener(): void {
    const disposable = this.configManager.onConfigurationChanged(() => {
      // Re-evaluate button visibility with current editor
      const editor = vscode.window.activeTextEditor;
      this.updateButtonVisibility(editor);
    });
    
    this.disposables.push(disposable);
  }

  /**
   * Disposes all registered listeners
   * Should be called when the extension is deactivated
   */
  dispose(): void {
    this.disposables.forEach(d => d.dispose());
    this.disposables = [];
  }
}
