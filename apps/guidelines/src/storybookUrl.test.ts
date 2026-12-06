import { describe, expect, it } from 'vitest';
import { withStorybookBranch } from './storybookUrl';

describe('withStorybookBranch', () => {
  it('replaces the branch of an IDS Chromatic Storybook URL', () => {
    expect(
      withStorybookBranch(
        'https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-alert--docs',
        'feat-guidelines',
      ),
    ).toBe(
      'https://feat-guidelines--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-alert--docs',
    );
  });

  it('handles the components and tokens Storybooks', () => {
    expect(
      withStorybookBranch(
        'https://main--69166895eb243715fcd0d241.chromatic.com/iframe.html',
        'feat-guidelines',
      ),
    ).toBe(
      'https://feat-guidelines--69166895eb243715fcd0d241.chromatic.com/iframe.html',
    );
  });

  it('uses the build branch by default', () => {
    expect(
      withStorybookBranch(
        'https://other--691abcc79dfa560a36d0a74f.chromatic.com/',
      ),
    ).toBe('https://main--691abcc79dfa560a36d0a74f.chromatic.com/');
  });

  it('leaves other URLs unchanged', () => {
    const url = 'https://main--000000000000000000000000.chromatic.com/';
    expect(withStorybookBranch(url, 'feat-guidelines')).toBe(url);
    expect(withStorybookBranch('https://figma.com/file/abc', 'x')).toBe(
      'https://figma.com/file/abc',
    );
  });
});
