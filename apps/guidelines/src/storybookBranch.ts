import { execSync } from 'node:child_process';

function getCurrentBranch() {
  try {
    // eslint-disable-next-line sonarjs/no-os-command-from-path -- dev server only, uses the developer's git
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
    // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- an empty value falls back too
    process.env.VITE_STORYBOOK_BRANCH ||
    (command === 'serve' ? getCurrentBranch() : 'main')
  );
}
