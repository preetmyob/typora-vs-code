const vscode = {
  commands: { registerCommand: jest.fn(), executeCommand: jest.fn() },
  window: {
    createOutputChannel: jest.fn(() => ({ appendLine: jest.fn(), dispose: jest.fn() })),
    showInformationMessage: jest.fn(),
    showErrorMessage: jest.fn(),
    activeTextEditor: undefined as any,
  },
  workspace: {
    getConfiguration: jest.fn(() => ({ get: jest.fn().mockReturnValue('') })),
  },
  Uri: { file: (f: string) => ({ fsPath: f, scheme: 'file' }) },
};
module.exports = vscode;
