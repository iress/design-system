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

/**
 * The branch that story embeds, Storybook links and raw GitHub links point at.
 * Builds default to main, which is served at the site root. CI sets
 * VITE_STORYBOOK_BRANCH to the branch being built, so each branch preview
 * links to its own stories. The dev server uses the current branch, so you see
 * your branch's stories while you work. VITE_STORYBOOK_BRANCH overrides both.
 */
export function getBuildBranch(command: 'build' | 'serve') {
  return (
    process.env.VITE_STORYBOOK_BRANCH ||
    (command === 'serve' ? getCurrentBranch() : 'main')
  );
}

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
