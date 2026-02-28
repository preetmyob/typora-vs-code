import * as vscode from 'vscode';

/**
 * Interface for validating markdown files
 */
export interface FileValidator {
  /**
   * Checks if a document is a markdown file
   * @param document The document to check
   * @returns true if the document is a markdown file, false otherwise
   */
  isMarkdownFile(document: vscode.TextDocument): boolean;

  /**
   * Gets the active markdown file from the editor
   * @returns The active markdown document, or undefined if none
   */
  getActiveMarkdownFile(): vscode.TextDocument | undefined;
}

/**
 * Implementation of FileValidator for markdown files
 */
export class MarkdownFileValidator implements FileValidator {
  private static readonly MARKDOWN_EXTENSIONS = ['.md', '.markdown'];
  private static readonly MARKDOWN_LANGUAGE_ID = 'markdown';
  private static readonly FILE_SCHEME = 'file';

  /**
   * Checks if a document is a markdown file based on extension or language mode
   */
  isMarkdownFile(document: vscode.TextDocument): boolean {
    if (!this.isFileScheme(document)) {
      return false;
    }

    return this.hasMarkdownLanguageId(document) || this.hasMarkdownExtension(document);
  }

  /**
   * Gets the active markdown file from the current editor
   */
  getActiveMarkdownFile(): vscode.TextDocument | undefined {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      return undefined;
    }

    const document = editor.document;
    return this.isFileScheme(document) && this.isMarkdownFile(document) 
      ? document 
      : undefined;
  }

  /**
   * Checks if the document has a file URI scheme
   */
  private isFileScheme(document: vscode.TextDocument): boolean {
    return document.uri.scheme === MarkdownFileValidator.FILE_SCHEME;
  }

  /**
   * Checks if the document has markdown language mode
   */
  private hasMarkdownLanguageId(document: vscode.TextDocument): boolean {
    return document.languageId === MarkdownFileValidator.MARKDOWN_LANGUAGE_ID;
  }

  /**
   * Checks if the document has a markdown file extension
   */
  private hasMarkdownExtension(document: vscode.TextDocument): boolean {
    const fileName = document.fileName.toLowerCase();
    return MarkdownFileValidator.MARKDOWN_EXTENSIONS.some(ext => fileName.endsWith(ext));
  }
}
