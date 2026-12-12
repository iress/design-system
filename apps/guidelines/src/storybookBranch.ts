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
 * The longest branch slug in a Chromatic link. A hostname label can be at
 * most 63 characters, and Chromatic's is `<branch>--<24-character app id>`,
 * so it shortens longer branch names to 37 characters.
 */
const MAX_STORYBOOK_BRANCH_LENGTH = 37;

/**
 * Turns a branch name into the Chromatic branch slug used for story embeds,
 * shortened as Chromatic does.
 * A detached HEAD (common in CI checkouts) reports the literal "HEAD", which
 * has no Chromatic build, so it falls back to main.
 */
export function toStorybookBranch(branch: string) {
  const name = branch.trim();
  return (!name || name === 'HEAD' ? 'main' : name)
    .replace(/[^a-zA-Z0-9-]/g, '-')
    .slice(0, MAX_STORYBOOK_BRANCH_LENGTH);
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
