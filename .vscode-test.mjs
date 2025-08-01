import { defineConfig } from '@vscode/test-cli';

export default defineConfig({
  files: 'out/test/**/*.test.js',
  version: '1.102.2',
  workspaceFolder: './test-workspace',
  mocha: {
    ui: 'tdd',
    timeout: 20000,
    color: true
  },
  coverage: {
    includeAll: true,
    exclude: ['out/test/**'],
    reporter: ['text', 'html', 'lcov']
  }
});
