import { defineConfig } from '@vscode/test-cli';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig([
  {
    files: 'out/test/integration/step-definitions/**/*.steps.js',
    version: 'stable',
    workspaceFolder: './test/integration/fixtures',
    extensionDevelopmentPath: resolve(__dirname),
    launchArgs: [
      '--disable-extensions',
      '--disable-gpu'
    ]
  }
]);
