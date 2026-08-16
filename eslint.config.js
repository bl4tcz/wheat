import js from '@eslint/js';
import globals from 'globals';

/* Reglas de corrección, no de estilo. El juego está escrito en un estilo muy
   comprimido a propósito (game.js sobre todo); si el linter peleara con eso
   nadie lo miraría. Aquí sólo entra lo que rompe el juego de verdad:
   identificadores inexistentes, variables muertas, claves duplicadas. */
export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'artifacts/**'],
  },
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    rules: {
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      'no-alert': 'error',
      'no-var': 'error',
      'no-duplicate-imports': 'error',
      'no-constant-binary-expression': 'error',
      'no-self-compare': 'error',
      'no-unmodified-loop-condition': 'error',
      'no-unreachable-loop': 'error',
      eqeqeq: ['error', 'smart'],
    },
  },
  {
    files: ['tools/**/*.mjs', 'tests/**/*.mjs', 'eslint.config.js', 'vite.config.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      /* browser además de node: los callbacks de page.evaluate() se escriben
         aquí pero se ejecutan dentro de la página. */
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
    },
  },
];
