import js from '@eslint/js';
import globals from 'globals';
import i18next from 'eslint-plugin-i18next';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
  },
  {
    // All UI text must go through t(): flag literal strings in JSX text and text-bearing props.
    files: ['src/components/**/*.tsx', 'src/App.tsx'],
    plugins: { i18next },
    rules: {
      'i18next/no-literal-string': [
        'error',
        {
          mode: 'jsx-only',
          // Only props that hold human-readable text; technical props (dataKey, kind…) are fine.
          'jsx-attributes': { include: ['^(placeholder|title|alt|label|aria-label|aria-description)$'] },
          'object-properties': { include: ['^(placeholder|title|alt|label)$'] },
        },
      ],
    },
  },
);
