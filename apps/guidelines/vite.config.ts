import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import mdx from '@mdx-js/rollup';
import remarkGfm from 'remark-gfm';
import rehypePrism from 'rehype-prism-plus';
import rehypeSlug from 'rehype-slug';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { rehypeStorybookBranch } from './src/rehypeStorybookBranch';
import { rehypeTabSections } from './src/rehypeTabSections';
import { rehypePageHeading } from './src/rehypePageHeading';
import { aiFilesPlugin, toGitBranch } from './src/aiFiles';
import { getBuildBranch, toStorybookBranch } from './src/storybookBranch';

const idsVersion: string = JSON.parse(
  readFileSync(
    resolve(__dirname, '../../packages/components/package.json'),
    'utf-8',
  ),
).version;

export default defineConfig(({ command }) => {
  const buildBranch = getBuildBranch(command);
  const storybookBranch = toStorybookBranch(buildBranch);

  return {
    plugins: [
      tanstackRouter(),
      mdx({
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          rehypeSlug,
          rehypeTabSections,
          rehypePageHeading,
          [rehypePrism, { ignoreMissing: true }],
          [rehypeStorybookBranch, { branch: storybookBranch }],
        ],
        providerImportSource: '@mdx-js/react',
      }),
      react(),
      aiFilesPlugin({
        repoRoot: resolve(__dirname, '../..'),
        branch: toGitBranch(buildBranch),
      }),
    ],
    base: '/design-system/',
    define: {
      __STORYBOOK_BRANCH__: JSON.stringify(storybookBranch),
      __IDS_VERSION__: JSON.stringify(idsVersion),
    },
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
        '@ai-docs': resolve(__dirname, '../../packages/components/.ai'),
      },
    },
    build: {
      outDir: 'dist',
    },
    server: {
      port: 5555,
      strictPort: true,
    },
  };
});
