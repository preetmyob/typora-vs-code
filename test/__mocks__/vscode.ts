export class Uri {
  scheme: string;
  path: string;

  constructor(scheme: string, path: string) {
    this.scheme = scheme;
    this.path = path;
  }

  static file(path: string): Uri {
    return new Uri('file', path);
  }

  static parse(value: string): Uri {
    const colonIndex = value.indexOf(':');
    const scheme = colonIndex > 0 ? value.substring(0, colonIndex) : 'file';
    const path = colonIndex > 0 ? value.substring(colonIndex + 1) : value;
    return new Uri(scheme, path);
  }
}

export interface TextDocument {
  uri: Uri;
  fileName: string;
  languageId: string;
  version: number;
  isDirty: boolean;
  isUntitled: boolean;
  lineCount: number;
}

export const window = {
  activeTextEditor: undefined as any
};

export const workspace = {
  getConfiguration: jest.fn().mockReturnValue({
    get: jest.fn()
  }),
  onDidChangeConfiguration: jest.fn()
};
