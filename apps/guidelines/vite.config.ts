import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import mdx from '@mdx-js/rollup';
import remarkGfm from 'remark-gfm';
import rehypePrism from 'rehype-prism-plus';
import rehypeSlug from 'rehype-slug';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { rehypeStorybookBranch } from './src/rehypeStorybookBranch';
import { rehypeTabSections } from './src/rehypeTabSections';
import { rehypePageHeading } from './src/rehypePageHeading';
import { aiFilesPlugin, toGitBranch } from './src/aiFiles';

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

// `yarn build` sets VITE_STORYBOOK_BRANCH=main, because docs/ is committed and
// published from main: a branch name baked in would break the docs-check job on
// main and in the merge queue, and the links once the branch is deleted. `dev`
// and `preview` use the current branch so local previews embed its stories.
const buildBranch = process.env.VITE_STORYBOOK_BRANCH || getCurrentBranch();
const storybookBranch = toStorybookBranch(buildBranch);

const idsVersion: string = JSON.parse(
  readFileSync(
    resolve(__dirname, '../../packages/components/package.json'),
    'utf-8',
  ),
).version;

export default defineConfig({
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
});
