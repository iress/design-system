import { getBuildBranch, toStorybookBranch } from './storybookBranch';

const execSync = vi.hoisted(() => vi.fn(() => 'feat/guidelines\n'));

// Named imports of Node builtins resolve through the default export, so mock
// both.
vi.mock('node:child_process', () => ({ default: { execSync }, execSync }));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('getBuildBranch', () => {
  // Checked through toStorybookBranch, as vite.config does for
  // __STORYBOOK_BRANCH__
  it.each([
    ['build', undefined, 'main'],
    ['serve', undefined, 'feat-guidelines'],
    ['build', 'feat/guidelines', 'feat-guidelines'],
    ['serve', 'main', 'main'],
  ] as const)(
    'vite %s with VITE_STORYBOOK_BRANCH=%s uses %s',
    (command, branch, expected) => {
      // undefined clears it, as CI sets it
      vi.stubEnv('VITE_STORYBOOK_BRANCH', branch);

      expect(toStorybookBranch(getBuildBranch(command))).toBe(expected);
    },
  );

  it('ignores an empty VITE_STORYBOOK_BRANCH', () => {
    vi.stubEnv('VITE_STORYBOOK_BRANCH', '');

    expect(getBuildBranch('build')).toBe('main');
  });

  it('uses main for the dev server when git cannot report the branch', () => {
    vi.stubEnv('VITE_STORYBOOK_BRANCH', undefined);
    execSync.mockImplementationOnce(() => {
      throw new Error('not a git repository');
    });

    expect(getBuildBranch('serve')).toBe('main');
  });
});

describe('toStorybookBranch', () => {
  it.each([
    ['HEAD', 'main'],
    ['', 'main'],
    ['main', 'main'],
    ['feat/guidelines', 'feat-guidelines'],
    // Chromatic shortens branch names to 37 characters
    [
      'feat/form-schema-required-indicators-1065',
      'feat-form-schema-required-indicators-',
    ],
  ])('maps %j to %j', (branch, expected) => {
    expect(toStorybookBranch(branch)).toBe(expected);
  });
});
