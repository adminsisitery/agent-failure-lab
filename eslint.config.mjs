import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['work/**'] },
  js.configs.recommended,
  {
    linterOptions: { noInlineConfig: true },
    rules: {
      eqeqeq: ['error', 'smart'],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'no-shadow': 'error',
      'no-throw-literal': 'error',
    },
  },
  { files: ['**/*.mjs'], languageOptions: { globals: globals.nodeBuiltin } },
  { files: ['test/**/*.js', '**/*.cjs'], languageOptions: { sourceType: 'commonjs', globals: globals.node } },
  { files: ['art.js', 'engine.js', 'lab.js'], languageOptions: { sourceType: 'script', globals: globals.browser } },
  { files: ['engine.js'], languageOptions: { globals: { module: 'readonly' } } },
  { files: ['art.js'], rules: { 'no-unused-vars': ['error', { varsIgnorePattern: '^drawScene$' }] } },
  { files: ['lab.js'], languageOptions: { globals: { runLab: 'readonly', challengeCases: 'readonly', drawScene: 'readonly' } } },
];
