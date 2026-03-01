/**
 * Test Workspace Manager
 * 
 * Manages temporary test workspaces for integration tests.
 * Provides utilities for creating workspaces, opening files, and cleanup.
 * 
 * Requirements: 8.1, 8.2, 11.4
 */

import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

/**
 * Represents a file to be created in the test workspace
 */
export interface WorkspaceFile {
  /** File name (relative to workspace root) */
  name: string;
  /** File content */
  content: string;
  /** Optional language identifier (e.g., 'markdown', 'plaintext') */
  language?: string;
}

/**
 * Manages temporary test workspaces for integration tests
 */
export class TestWorkspaceManager {
  private workspacePath: string = '';
  private createdFiles: string[] = [];
  private readonly fixturesDir: string;

  constructor() {
    this.fixturesDir = path.join(__dirname, '..', 'fixtures');
  }

  /**
   * Create a temporary workspace with specified files
   * @param files Array of files to create in the workspace
   * @returns Path to the created workspace
   */
  async createWorkspace(files: WorkspaceFile[]): Promise<string> {
    this.validateFiles(files);
    
    const tempDir = this.createTempDirectory();
    this.workspacePath = tempDir;

    await this.createWorkspaceFiles(files, tempDir);

    return this.workspacePath;
  }

  /**
   * Validate workspace files before creation
   * @param files Array of files to validate
   * @throws Error if any file is invalid
   */
  private validateFiles(files: WorkspaceFile[]): void {
    for (const file of files) {
      if (!file.name || file.name.trim() === '') {
        throw new Error('File name cannot be empty');
      }
    }
  }

  /**
   * Create a unique temporary directory for the workspace
   * @returns Path to the created temporary directory
   */
  private createTempDirectory(): string {
    const timestamp = Date.now();
    const tempDir = path.join(this.fixturesDir, `temp-${timestamp}`);
    
    this.ensureDirectoryExists(tempDir);
    
    return tempDir;
  }

  /**
   * Ensure a directory exists, creating it if necessary
   * @param dirPath Path to the directory
   */
  private ensureDirectoryExists(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  /**
   * Create all workspace files in the specified directory
   * @param files Array of files to create
   * @param baseDir Base directory for file creation
   */
  private async createWorkspaceFiles(files: WorkspaceFile[], baseDir: string): Promise<void> {
    for (const file of files) {
      const filePath = path.join(baseDir, file.name);
      
      // Ensure parent directory exists
      const fileDir = path.dirname(filePath);
      this.ensureDirectoryExists(fileDir);

      // Write file content
      fs.writeFileSync(filePath, file.content, 'utf8');
      this.createdFiles.push(filePath);
    }
  }

  /**
   * Open a file in the VS Code editor
   * @param filePath Absolute path to the file to open
   * @param language Optional language identifier to set for the document
   * @returns The opened text editor
   */
  async openFile(filePath: string, language?: string): Promise<vscode.TextEditor> {
    const uri = vscode.Uri.file(filePath);
    const document = await vscode.workspace.openTextDocument(uri);
    
    // Set language if specified
    if (language) {
      await vscode.languages.setTextDocumentLanguage(document, language);
    }
    
    const editor = await vscode.window.showTextDocument(document);
    return editor;
  }

  /**
   * Clean up workspace after tests
   * Removes temporary files and closes editors
   */
  async cleanup(): Promise<void> {
    await this.closeAllEditors();
    this.deleteCreatedFiles();
    this.deleteWorkspaceDirectory();
    this.resetState();
  }

  /**
   * Close all open editors
   */
  private async closeAllEditors(): Promise<void> {
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  }

  /**
   * Delete all files created during workspace setup
   */
  private deleteCreatedFiles(): void {
    for (const filePath of this.createdFiles) {
      this.safeDeleteFile(filePath);
    }
  }

  /**
   * Safely delete a file, logging warnings on failure
   * @param filePath Path to the file to delete
   */
  private safeDeleteFile(filePath: string): void {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.warn(`Failed to delete file ${filePath}:`, error);
    }
  }

  /**
   * Delete the workspace directory if it was created by this manager
   */
  private deleteWorkspaceDirectory(): void {
    if (!this.workspacePath || !fs.existsSync(this.workspacePath)) {
      return;
    }

    // Only delete if it's a temp directory we created
    if (!this.isTempDirectory(this.workspacePath)) {
      return;
    }

    try {
      this.deleteRemainingFiles(this.workspacePath);
      fs.rmdirSync(this.workspacePath);
    } catch (error) {
      console.warn(`Failed to delete workspace directory ${this.workspacePath}:`, error);
    }
  }

  /**
   * Check if a directory is a temporary directory created by this manager
   * @param dirPath Path to check
   * @returns True if the directory is a temp directory
   */
  private isTempDirectory(dirPath: string): boolean {
    return dirPath.includes('temp-');
  }

  /**
   * Delete any remaining files in a directory
   * @param dirPath Path to the directory
   */
  private deleteRemainingFiles(dirPath: string): void {
    const files = fs.readdirSync(dirPath);
    for (const file of files) {
      const filePath = path.join(dirPath, file);
      this.safeDeleteFile(filePath);
    }
  }

  /**
   * Reset the manager's internal state
   */
  private resetState(): void {
    this.workspacePath = '';
    this.createdFiles = [];
  }

  /**
   * Get absolute path to a fixture file
   * @param filename Name of the fixture file
   * @returns Absolute path to the fixture file
   */
  getFixturePath(filename: string): string {
    return path.join(this.fixturesDir, filename);
  }
}
