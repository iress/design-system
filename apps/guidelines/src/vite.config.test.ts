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

describe('Storybook build branch', () => {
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

describe('build-branch.txt', () => {
  it.each([
    [undefined, 'main\n'],
    ['feat/guidelines', 'feat/guidelines\n'],
  ])('with VITE_STORYBOOK_BRANCH=%s records %j', async (branch, source) => {
    const config = await loadConfig('build', branch);
    const plugin = config.plugins
      ?.flat()
      .find(
        (p): p is { name: string; generateBundle: () => void } =>
          typeof p === 'object' &&
          p !== null &&
          'name' in p &&
          p.name === 'build-branch',
      );
    const emitFile = vi.fn();

    plugin?.generateBundle.call({ emitFile });

    expect(emitFile).toHaveBeenCalledWith({
      type: 'asset',
      fileName: 'build-branch.txt',
      source,
    });
  });
});
