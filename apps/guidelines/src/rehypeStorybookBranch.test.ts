import { describe, expect, it } from 'vitest';
import { rehypeStorybookBranch } from './rehypeStorybookBranch';

const MAIN_URL =
  'https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-alert--docs';
const BRANCH_URL =
  'https://feat-guidelines--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-alert--docs';

const transform = rehypeStorybookBranch({ branch: 'feat-guidelines' });

describe('rehypeStorybookBranch', () => {
  it('rewrites markdown links', () => {
    const link = { type: 'element', properties: { href: MAIN_URL } };
    transform({ type: 'root', children: [link] });
    expect(link.properties.href).toBe(BRANCH_URL);
  });

  it('rewrites href attributes on JSX elements', () => {
    const href = { type: 'mdxJsxAttribute', name: 'href', value: MAIN_URL };
    const mode = { type: 'mdxJsxAttribute', name: 'mode', value: 'secondary' };
    const button = {
      type: 'mdxJsxFlowElement',
      attributes: [mode, href],
      children: [],
    };
    transform({
      type: 'root',
      children: [{ type: 'element', children: [button] }],
    });
    expect(href.value).toBe(BRANCH_URL);
    expect(mode.value).toBe('secondary');
  });

  it('leaves other links unchanged', () => {
    const link = {
      type: 'element',
      properties: { href: 'https://figma.com/file/abc' },
    };
    transform({ type: 'root', children: [link] });
    expect(link.properties.href).toBe('https://figma.com/file/abc');
  });
});
