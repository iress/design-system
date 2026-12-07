import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import mdx from '@mdx-js/rollup';
import remarkGfm from 'remark-gfm';
import rehypePrism from 'rehype-prism-plus';
import rehypeSlug from 'rehype-slug';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { rehypeStorybookBranch } from './src/rehypeStorybookBranch';
import { rehypeTabSections } from './src/rehypeTabSections';

function getCurrentBranch() {
  try {
    return execSync('git rev-parse --abbrev-ref HEAD', {
      encoding: 'utf-8',
    }).trim();
  } catch {
    return 'main';
  }
}

/**
 * Turns a branch name into the Chromatic branch slug used for story embeds.
 * A detached HEAD (common in CI checkouts) reports the literal "HEAD", which
 * has no Chromatic build, so it falls back to main.
 */
export function toStorybookBranch(branch: string) {
  const name = branch.trim();
  return (!name || name === 'HEAD' ? 'main' : name).replace(
    /[^a-zA-Z0-9-]/g,
    '-',
  );
}

const storybookBranch = toStorybookBranch(
  process.env.VITE_STORYBOOK_BRANCH || getCurrentBranch(),
);

export default defineConfig({
  plugins: [
    tanstackRouter(),
    mdx({
      remarkPlugins: [remarkGfm],
      rehypePlugins: [
        rehypeSlug,
        rehypeTabSections,
        [rehypePrism, { ignoreMissing: true }],
        [rehypeStorybookBranch, { branch: storybookBranch }],
      ],
      providerImportSource: '@mdx-js/react',
    }),
    react(),
  ],
  base: '/design-system/',
  define: {
    __STORYBOOK_BRANCH__: JSON.stringify(storybookBranch),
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
});
