import typescriptEslintParser from '@typescript-eslint/parser';
import typescriptEslintPlugin from '@typescript-eslint/eslint-plugin';
import prettierPlugin from 'eslint-plugin-prettier';

// Dynamic imports for optional plugins
export async function createReactConfig() {
  const [reactHooksPlugin, reactRefreshPlugin] = await Promise.all([
    import('eslint-plugin-react-hooks'),
    import('eslint-plugin-react-refresh'),
  ]);

  return {
    files: ['**/*.{jsx,tsx}'],
    plugins: {
      'react-hooks': reactHooksPlugin.default,
      'react-refresh': reactRefreshPlugin.default,
    },
    rules: {
      ...reactHooksPlugin.default.configs.recommended.rules,
      'react-refresh/only-export-components': 'off', // Improved in v6
    },
  };
}

export async function createMdxConfig() {
  const mdxPlugin = await import('eslint-plugin-mdx');

  return {
    ...mdxPlugin.flat,
    files: ['**/*.mdx'],
    rules: {
      ...mdxPlugin.flat.rules,
    },
  };
}

export async function createSonarConfig() {
  const sonarjsPlugin = await import('eslint-plugin-sonarjs');

  return {
    files: ['**/*.{js,jsx,ts,tsx,mjs,cjs}'],
    plugins: {
      sonarjs: sonarjsPlugin.default,
    },
    rules: {
      ...sonarjsPlugin.default.configs['recommended-legacy'].rules,
      // Common overrides for design system context
      'sonarjs/deprecation': 'off',
      'sonarjs/function-return-type': 'off',
      'sonarjs/todo-tag': 'off',
      // eslint-plugin-sonarjs 4.2 reports false positives for these on 5.x,
      // e.g. generic `T` arguments and optional chaining
      'sonarjs/argument-type': 'off',
      'sonarjs/null-dereference': 'off',
      // Only matters with exactOptionalPropertyTypes, which we don't use.
      // Following it means wrapping prop types in NonNullable<>, which makes
      // the generated props tables hard to read
      'sonarjs/no-redundant-optional': 'off',
    },
  };
}

// Base configuration that all projects can extend
export const baseIgnores = [
  '**/dist/**',
  '**/coverage/**',
  '**/node_modules/**',
  '**/mockServiceWorker.js',
  '**/prettier.config.mjs',
  '**/storybook-static/**',
];

export const baseJavaScriptConfig = {
  files: ['**/*.{js,jsx,ts,tsx,mjs,cjs}'],
  languageOptions: {
    globals: {
      browser: true,
      es2020: true,
    },
  },
  plugins: {
    prettier: prettierPlugin,
  },
  rules: {
    ...prettierPlugin.configs.recommended.rules,
    'no-fallthrough': ['error', { commentPattern: 'falls?\\s?through' }],
  },
};

export const baseTypeScriptConfig = {
  files: ['**/*.ts', '**/*.tsx'],
  languageOptions: {
    parser: typescriptEslintParser,
    parserOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
  },
  plugins: {
    '@typescript-eslint': typescriptEslintPlugin,
  },
  rules: {
    ...typescriptEslintPlugin.configs['recommended-type-checked'].rules,
    ...typescriptEslintPlugin.configs['stylistic-type-checked'].rules,
    '@typescript-eslint/no-explicit-any': 'error',
    // Allow underscored `_value`
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    // Prefer `import {type Foo} from 'Foo';` but allow import() type annotations
    '@typescript-eslint/consistent-type-imports': [
      'warn',
      {
        prefer: 'type-imports',
        fixStyle: 'inline-type-imports',
        disallowTypeAnnotations: false,
      },
    ],
  },
};

// Factory function to create TypeScript config with project-specific settings
export const createTypeScriptConfig = (
  tsconfigRootDir,
  projectPaths = ['./tsconfig.json'],
) => ({
  ...baseTypeScriptConfig,
  languageOptions: {
    ...baseTypeScriptConfig.languageOptions,
    parserOptions: {
      ...baseTypeScriptConfig.languageOptions.parserOptions,
      tsconfigRootDir,
      project: projectPaths,
    },
  },
});

export const baseStoriesConfig = {
  files: ['**/*.stories.tsx'],
  rules: {
    'react/no-array-index-key': 'off', // Stories have mock data that do not have unique IDs
    'react-hooks/rules-of-hooks': 'off', // Stories use hooks in a way that is not a component
    'sonarjs/rules-of-hooks': 'off', // SonarJS equivalent rule
  },
};

export const baseTestConfig = {
  files: ['**/*.test.ts', '**/*.test.tsx'],
  rules: {
    '@typescript-eslint/no-empty-function': 'off', // Tests can have empty functions
    '@typescript-eslint/require-await': 'off',
    '@typescript-eslint/unbound-method': 'off',
    // SonarJS overrides for tests
    'sonarjs/no-duplicate-string': 'off',
    'sonarjs/no-nested-functions': 'off',
    'sonarjs/cognitive-complexity': 'off',
    'sonarjs/assertions-in-tests': 'off', // Does not seem to count .not annotations
  },
};
