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

describe('Storybook build branch', () => {
  it.each([undefined, 'feat/guidelines'])(
    'uses the same branch slug with VITE_STORYBOOK_BRANCH=%s',
    async (branch) => {
      vi.resetModules();
      vi.stubEnv('VITE_STORYBOOK_BRANCH', branch);

      try {
        const { default: config } = await import('../vite.config');

        expect(config.define?.__STORYBOOK_BRANCH__).toBe(
          JSON.stringify('feat-guidelines'),
        );
      } finally {
        vi.unstubAllEnvs();
      }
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
  it('records the branch the site was built from', async () => {
    vi.resetModules();
    // CI sets VITE_STORYBOOK_BRANCH, so clear it to read the mocked git branch.
    vi.stubEnv('VITE_STORYBOOK_BRANCH', undefined);
    const { default: config } = await import('../vite.config');
    vi.unstubAllEnvs();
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
      source: 'feat/guidelines\n',
    });
  });
});
