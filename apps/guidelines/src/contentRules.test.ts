import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const CONTENT_DIR = resolve(__dirname, '../content');

const listMdx = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return listMdx(path);
    return entry.name.endsWith('.mdx') ? [path] : [];
  });

/** Returns the line numbers of code fences that open inside a `## Design` section. */
const findCodeInDesign = (source: string): number[] => {
  const found: number[] = [];
  let section = '';
  let inFence = false;

  source.split('\n').forEach((line, index) => {
    if (line.startsWith('```')) {
      if (!inFence && section === 'Design') found.push(index + 1);
      inFence = !inFence;
      return;
    }
    if (inFence) return;
    const heading = /^## (.+)$/.exec(line);
    if (heading) section = heading[1].trim();
  });

  return found;
};

describe('guidelines content', () => {
  it('finds a code fence inside a Design section', () => {
    expect(
      findCodeInDesign('## Design\n\n```tsx\n<A />\n```\n\n## Develop\n'),
    ).toEqual([3]);
    expect(
      findCodeInDesign('## Design\n\nText\n\n## Develop\n\n```tsx\n<A />\n```'),
    ).toEqual([]);
  });

  it('keeps code out of the Design section of every page', () => {
    const offenders = listMdx(CONTENT_DIR).flatMap((file) =>
      findCodeInDesign(readFileSync(file, 'utf-8')).map(
        (line) => `${relative(CONTENT_DIR, file)}:${line}`,
      ),
    );

    expect(
      offenders,
      'Move code blocks from ## Design to ## Develop (see .github/instructions/guidelines-content.instructions.md)',
    ).toEqual([]);
  });
});
