// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildLlmsTxt, getAiPages, rawUrl, toGitBranch } from './aiFiles';

let root: string;

function write(path: string, content: string) {
  const file = join(root, path);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, content);
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'ai-files-'));
  write(
    'packages/components/.ai/index.json',
    JSON.stringify([
      {
        slug: 'button',
        type: 'components',
        name: 'IressButton',
        description: 'A clickable element.',
        path: 'components/button.md',
      },
      {
        slug: 'ai',
        type: 'get-started',
        name: 'AI',
        path: 'get-started/ai.md',
      },
      {
        slug: 'ui-doctor',
        type: 'skills',
        name: 'ui-doctor',
        path: 'skills/ui-doctor.md',
      },
    ]),
  );
  write('packages/components/.ai/components/button.md', '# Button');
  write('packages/components/.ai/get-started/ai.md', '# AI');
  write('packages/components/.ai/skills/ui-doctor.md', '# UI doctor');
  write(
    'packages/tokens/.ai/index.json',
    JSON.stringify({
      docs: [
        {
          slug: 'colour',
          name: 'Colour',
          description: 'Colour tokens.',
          path: 'tokens/colour.md',
        },
      ],
    }),
  );
  write('packages/tokens/.ai/tokens/colour.md', '# Colour');
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

const RAW = 'https://raw.githubusercontent.com/iress/design-system/main';

describe('buildLlmsTxt', () => {
  it('links every doc to the raw file on GitHub, grouped by section', () => {
    const txt = buildLlmsTxt(root, 'main');

    expect(txt).toMatch(/^# Iress Design System\n/);
    expect(txt).toContain(
      `## Get started\n\n- [AI](${RAW}/packages/components/.ai/get-started/ai.md)`,
    );
    expect(txt).toContain(
      `- [IressButton](${RAW}/packages/components/.ai/components/button.md): A clickable element.`,
    );
    expect(txt).toContain(
      `- [Colour](${RAW}/packages/tokens/.ai/tokens/colour.md): Colour tokens.`,
    );
    expect(txt).toContain(`(${RAW}/packages/components/.ai/index.json)`);
    // Sections follow the site navigation order
    expect(txt.indexOf('## Get started')).toBeLessThan(
      txt.indexOf('## Components'),
    );
  });

  it('links to the branch being built', () => {
    expect(buildLlmsTxt(root, 'feat/guidelines')).toContain(
      'https://raw.githubusercontent.com/iress/design-system/feat/guidelines/packages/components/.ai/components/button.md',
    );
  });
});

describe('getAiPages', () => {
  it('lists the guidelines routes with a markdown version', () => {
    expect(getAiPages(root, 'main')).toEqual({
      baseUrl: `${RAW}/packages/components/.ai`,
      pages: ['components/button', 'get-started/ai'],
    });
  });
});

describe('toGitBranch', () => {
  it.each([
    [undefined, 'main'],
    ['', 'main'],
    ['HEAD', 'main'],
    ['feat/guidelines', 'feat/guidelines'],
  ])('maps %j to %j', (branch, expected) => {
    expect(toGitBranch(branch)).toBe(expected);
  });
});

describe('rawUrl', () => {
  it('builds a raw.githubusercontent.com URL', () => {
    expect(rawUrl('main', 'README.md')).toBe(`${RAW}/README.md`);
  });
});
