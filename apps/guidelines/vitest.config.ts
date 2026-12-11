/// <reference types="vitest" />
import { defineConfig } from 'vitest/config';
import { resolve } from 'path';
import { aiFilesPlugin } from './src/aiFiles';

export default defineConfig({
  plugins: [
    aiFilesPlugin({ repoRoot: resolve(__dirname, '../..'), branch: 'main' }),
  ],
  define: {
    __STORYBOOK_BRANCH__: JSON.stringify('main'),
    __IDS_VERSION__: JSON.stringify('6.0.0'),
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['./src/**/*.test.{ts,tsx}'],
    reporters: ['verbose'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html', 'json', 'json-summary'],
      // Current level: never checked before. Raise it as tests are added.
      thresholds: { lines: 74 },
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/vite-env.d.ts',
        'src/mdx.d.ts',
        'src/routeTree.gen.ts',
        'src/routes/**',
        'src/components/heroes/**',
        'src/**/*.test.*',
      ],
    },
  },
});
