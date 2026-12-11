import type { ConfigEnv, UserConfig } from 'vite';
import { describe, expect, it, vi } from 'vitest';

vi.mock('node:child_process', async (importOriginal) => {
  const original = await importOriginal<typeof import('node:child_process')>();
  const execSync = () => 'feat/guidelines\n';
  // Named imports of Node builtins resolve through the default export, so
  // mock both.
  return {
    ...original,
    default: { ...original, execSync },
    execSync,
  };
});

// Loads the config for a vite command, with VITE_STORYBOOK_BRANCH set to
// `branch` (undefined clears it, as CI sets it).
const loadConfig = async (
  command: ConfigEnv['command'],
  branch?: string,
): Promise<UserConfig> => {
  vi.resetModules();
  vi.stubEnv('VITE_STORYBOOK_BRANCH', branch);
  try {
    const { default: config } = await import('../vite.config');
    return config({ command, mode: 'test' });
  } finally {
    vi.unstubAllEnvs();
  }
};

// Each case re-imports vite.config and its plugins, which can take over 5s
// under coverage.
describe('Storybook build branch', { timeout: 30_000 }, () => {
  it.each([
    ['build', undefined, 'main'],
    ['serve', undefined, 'feat-guidelines'],
    ['build', 'feat/guidelines', 'feat-guidelines'],
    ['serve', 'main', 'main'],
  ] as const)(
    'vite %s with VITE_STORYBOOK_BRANCH=%s uses %s',
    async (command, branch, expected) => {
      const config = await loadConfig(command, branch);

      expect(config.define?.__STORYBOOK_BRANCH__).toBe(
        JSON.stringify(expected),
      );
    },
  );
});

describe('toStorybookBranch', () => {
  it.each([
    ['HEAD', 'main'],
    ['', 'main'],
    ['main', 'main'],
    ['feat/guidelines', 'feat-guidelines'],
  ])('maps %j to %j', async (branch, expected) => {
    const { toStorybookBranch } = await import('../vite.config');
    expect(toStorybookBranch(branch)).toBe(expected);
  });
});
