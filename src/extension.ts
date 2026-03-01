import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
import { spawn } from 'child_process';

const COMMAND_ID = 'typora-markdown-editor.openInTypora';
const CONFIG_SECTION = 'typora-markdown-editor';

export function activate(context: vscode.ExtensionContext) {
  const outputChannel = vscode.window.createOutputChannel('Typora Markdown Editor');
  context.subscriptions.push(outputChannel);

  context.subscriptions.push(
    vscode.commands.registerCommand(COMMAND_ID, async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor || !isMarkdown(editor.document)) {
        vscode.window.showInformationMessage('This command only works with markdown files.');
        return;
      }

      const doc = editor.document;
      if (doc.uri.scheme !== 'file') {
        vscode.window.showInformationMessage('Please save the file before opening in Typora.');
        return;
      }

      // Handle unsaved changes
      if (doc.isDirty) {
        const choice = await vscode.window.showInformationMessage(
          'This file has unsaved changes. What would you like to do?',
          'Save', 'Discard', 'Cancel'
        );
        if (choice === 'Save') {
          if (!await doc.save()) {
            vscode.window.showErrorMessage('Failed to save the file. Cannot open in Typora.');
            return;
          }
        } else if (choice !== 'Discard') {
          return; // Cancel or dismissed
        }
      }

      // Launch Typora
      const filePath = doc.uri.fsPath;
      try {
        const execPath = await findTypora();
        if (!execPath) {
          const action = await vscode.window.showErrorMessage(
            'Typora not found. Please install Typora or configure a custom path in settings.',
            'Open Settings'
          );
          if (action === 'Open Settings') {
            vscode.commands.executeCommand('workbench.action.openSettings', `@ext:${CONFIG_SECTION}`);
          }
          return;
        }
        launchTypora(execPath, filePath);
      } catch (err: any) {
        outputChannel.appendLine(`[${new Date().toISOString()}] Launch error: ${err.message}`);
        const action = await vscode.window.showErrorMessage(
          'Failed to launch Typora. Please check that Typora is installed correctly.',
          'Open Settings'
        );
        if (action === 'Open Settings') {
          vscode.commands.executeCommand('workbench.action.openSettings', `@ext:${CONFIG_SECTION}`);
        }
      }
    })
  );
}

export function deactivate() {}

function isMarkdown(doc: vscode.TextDocument): boolean {
  if (doc.languageId === 'markdown') { return true; }
  const ext = doc.fileName.toLowerCase();
  return ext.endsWith('.md') || ext.endsWith('.markdown');
}

async function findTypora(): Promise<string | undefined> {
  const customPath = vscode.workspace
    .getConfiguration(CONFIG_SECTION)
    .get<string>('typoraPath', '')
    .trim();

  if (customPath && await fileExists(customPath)) { return customPath; }

  const defaults = getDefaultPaths();
  for (const p of defaults) {
    if (await fileExists(p)) { return p; }
  }
  return undefined;
}

function getDefaultPaths(): string[] {
  switch (process.platform) {
    case 'win32': {
      const local = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
      return [
        'C:\\Program Files\\Typora\\Typora.exe',
        path.join(local, 'Programs', 'Typora', 'Typora.exe')
      ];
    }
    case 'darwin':
      return ['/Applications/Typora.app'];
    default:
      return ['/usr/bin/typora', '/usr/local/bin/typora', path.join(os.homedir(), '.local', 'bin', 'typora')];
  }
}

async function fileExists(p: string): Promise<boolean> {
  try { await fs.promises.access(p); return true; } catch { return false; }
}

function launchTypora(execPath: string, filePath: string): void {
  if (process.platform === 'darwin') {
    spawn('open', ['-a', execPath, filePath], { detached: true, stdio: 'ignore' }).unref();
  } else {
    spawn(execPath, [filePath], { detached: true, stdio: 'ignore' }).unref();
  }
}
