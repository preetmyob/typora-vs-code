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
    this.initializeListeners();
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
    if (!this.hasActiveEditor(editor)) {
      return;
    }

    // Evaluate visibility conditions
    // Note: Actual visibility is controlled by VS Code's "when" clause in package.json
    // This method ensures the conditions are properly evaluated
    const shouldBeVisible = this.shouldButtonBeVisible(editor);
    
    // The visibility is managed by VS Code's context system
    // The "when" clause in package.json handles that based on:
    // - resourceLangId == markdown
    // - config.typora-markdown-editor.showEditorButton
  }

  /**
   * Determines if the button should be visible based on file type and configuration
   * 
   * @param editor The active text editor
   * @returns true if both markdown file check and configuration check pass
   * @private
   */
  private shouldButtonBeVisible(editor: vscode.TextEditor): boolean {
    const isMarkdownFile = this.isMarkdownFile(editor);
    const isButtonEnabled = this.isButtonEnabledInConfig();
    
    return isMarkdownFile && isButtonEnabled;
  }

  /**
   * Checks if the active editor exists
   * 
   * @param editor The editor to check
   * @returns true if editor is defined, false otherwise
   * @private
   */
  private hasActiveEditor(editor: vscode.TextEditor | undefined): editor is vscode.TextEditor {
    return editor !== undefined;
  }

  /**
   * Checks if the current file is a markdown file
   * 
   * @param editor The active text editor
   * @returns true if the file is markdown, false otherwise
   * @private
   */
  private isMarkdownFile(editor: vscode.TextEditor): boolean {
    return this.fileValidator.isMarkdownFile(editor.document);
  }

  /**
   * Checks if the button is enabled in configuration
   * 
   * @returns true if showEditorButton setting is enabled, false otherwise
   * @private
   */
  private isButtonEnabledInConfig(): boolean {
    const config = this.configManager.getConfiguration();
    return config.showEditorButton;
  }

  // ========================================
  // Listener Registration
  // ========================================

  /**
   * Initializes all event listeners
   * @private
   */
  private initializeListeners(): void {
    this.registerEditorChangeListener();
    this.registerConfigurationChangeListener();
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
    
    this.addDisposable(disposable);
  }

  /**
   * Registers a listener for configuration changes
   * Updates button visibility whenever the configuration changes
   * @private
   */
  private registerConfigurationChangeListener(): void {
    const disposable = this.configManager.onConfigurationChanged(() => {
      this.handleConfigurationChange();
    });
    
    this.addDisposable(disposable);
  }

  /**
   * Handles configuration changes by re-evaluating button visibility
   * @private
   */
  private handleConfigurationChange(): void {
    const editor = vscode.window.activeTextEditor;
    this.updateButtonVisibility(editor);
  }

  // ========================================
  // Resource Management
  // ========================================

  /**
   * Adds a disposable to the internal collection
   * @param disposable The disposable to track
   * @private
   */
  private addDisposable(disposable: vscode.Disposable): void {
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
