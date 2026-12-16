import { defineConfig } from '@pandacss/dev';
import themePreset from '@iress-oss/ids-theme-preset';
import {
  codegenPrepareHook,
  cssgenDoneHook,
  writeCssgenResult,
} from '@iress-oss/ids-theme-preset/hooks';

export default defineConfig({
  // Whether to use css reset, will probably be enabled in version 6
  preflight: true,

  dependencies: [
    '../theme-preset/dist/**/*.js',
    './packages/theme-preset/dist/**/*.js',
  ],

  // Where to look for your css declarations
  include: ['./src/**/*.{js,jsx,ts,tsx}'],

  // Files to exclude
  exclude: [
    './src/styled-system/**/*',
    './node_modules/**/*',
    './src/**/mocks/**/*',
    './src/**/*.test.{ts,tsx}',
    './src/**/*.stories.{ts,tsx}',
  ],

  presets: [themePreset],

  // The output directory for your css system
  outdir: './src/styled-system',

  // The JSX framework to use
  jsxFramework: 'react',

  // Minify generated CSS (reduces bundle size for consumers using IressShadow)
  minify: true,

  // Ensure token strictness so we catch changes in the design token schema
  strictTokens: true,
  strictPropertyValues: true,

  plugins: [
    {
      name: 'ids-components',
      hooks: {
        'codegen:prepare': ({ artifacts }) => codegenPrepareHook(artifacts),
        'cssgen:done': (args) =>
          writeCssgenResult(args, cssgenDoneHook(args.artifact, args.content)),
      },
    },
  ],
});
