jest.mock('vscode');
jest.mock('child_process');
jest.mock('fs');

import * as vscode from 'vscode';
import { activate, deactivate } from '../src/extension';

const mockVscode = vscode as jest.Mocked<typeof vscode>;

describe('extension', () => {
  let registeredCallback: Function;

  beforeEach(() => {
    jest.clearAllMocks();
    (mockVscode.commands.registerCommand as jest.Mock).mockImplementation((_id, cb) => {
      registeredCallback = cb;
      return { dispose: jest.fn() };
    });
    (mockVscode.window.createOutputChannel as jest.Mock).mockReturnValue({
      appendLine: jest.fn(), dispose: jest.fn(),
    });
    (mockVscode.workspace.getConfiguration as jest.Mock).mockReturnValue({
      get: jest.fn().mockReturnValue(''),
    });
  });

  it('registers the openInTypora command on activation', () => {
    const context = { subscriptions: [] } as any;
    activate(context);
    expect(mockVscode.commands.registerCommand).toHaveBeenCalledWith(
      'typora-markdown-editor.openInTypora',
      expect.any(Function)
    );
    expect(context.subscriptions.length).toBeGreaterThan(0);
  });

  it('shows info message when no active editor', async () => {
    const context = { subscriptions: [] } as any;
    activate(context);
    (mockVscode.window as any).activeTextEditor = undefined;
    await registeredCallback();
    expect(mockVscode.window.showInformationMessage).toHaveBeenCalledWith(
      'This command only works with markdown files.'
    );
  });

  it('shows info message for non-markdown files', async () => {
    const context = { subscriptions: [] } as any;
    activate(context);
    (mockVscode.window as any).activeTextEditor = {
      document: { languageId: 'javascript', fileName: 'test.js', uri: { scheme: 'file', fsPath: '/test.js' }, isDirty: false },
    };
    await registeredCallback();
    expect(mockVscode.window.showInformationMessage).toHaveBeenCalledWith(
      'This command only works with markdown files.'
    );
  });

  it('shows save prompt for unsaved file', async () => {
    const context = { subscriptions: [] } as any;
    activate(context);
    (mockVscode.window as any).activeTextEditor = {
      document: {
        languageId: 'markdown', fileName: 'test.md',
        uri: { scheme: 'file', fsPath: '/test.md' }, isDirty: true,
        save: jest.fn().mockResolvedValue(true),
      },
    };
    (mockVscode.window.showInformationMessage as jest.Mock).mockResolvedValue('Cancel');
    await registeredCallback();
    expect(mockVscode.window.showInformationMessage).toHaveBeenCalledWith(
      'This file has unsaved changes. What would you like to do?',
      'Save', 'Discard', 'Cancel'
    );
  });

  it('shows info message for untitled documents', async () => {
    const context = { subscriptions: [] } as any;
    activate(context);
    (mockVscode.window as any).activeTextEditor = {
      document: { languageId: 'markdown', fileName: 'Untitled-1', uri: { scheme: 'untitled' }, isDirty: false },
    };
    await registeredCallback();
    expect(mockVscode.window.showInformationMessage).toHaveBeenCalledWith(
      'Please save the file before opening in Typora.'
    );
  });

  it('deactivate does not throw', () => {
    expect(() => deactivate()).not.toThrow();
  });

  it('command icon uses custom Typora SVG paths', () => {
    const pkg = require('../package.json');
    const command = pkg.contributes.commands.find(
      (c: any) => c.command === 'typora-markdown-editor.openInTypora'
    );
    expect(command.icon).toEqual({
      light: 'resources/typora-icon-light.svg',
      dark: 'resources/typora-icon-dark.svg',
    });
  });
});
