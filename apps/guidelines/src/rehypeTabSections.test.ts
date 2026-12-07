import { describe, expect, it } from 'vitest';
import { rehypeTabSections } from './rehypeTabSections';

interface Node {
  type: string;
  [key: string]: unknown;
}

const text = (value: string) => ({ type: 'text', value });
const h2 = (value: string, id?: string) => ({
  type: 'element',
  tagName: 'h2',
  properties: id ? { id } : {},
  children: [text(value)],
});
const p = (value: string) => ({
  type: 'element',
  tagName: 'p',
  properties: {},
  children: [text(value)],
});

function run(children: Node[]) {
  const tree = { type: 'root', children };
  rehypeTabSections()(tree);
  return tree;
}

describe('rehypeTabSections', () => {
  it('wraps the content after the first tab heading in tab sections', () => {
    const esm = { type: 'mdxjsEsm', value: 'export const x = 1' };
    const tree = run([
      p('Intro'),
      h2('Design', 'design'),
      p('Design content'),
      esm,
      h2('Develop', 'develop'),
      p('Develop content'),
    ]);

    expect(tree.children).toEqual([
      p('Intro'),
      esm,
      {
        type: 'mdxJsxFlowElement',
        name: 'TabbedSections',
        attributes: [],
        children: [
          {
            type: 'mdxJsxFlowElement',
            name: 'TabSection',
            attributes: [
              { type: 'mdxJsxAttribute', name: 'name', value: 'Design' },
              { type: 'mdxJsxAttribute', name: 'id', value: 'design' },
            ],
            children: [p('Design content')],
          },
          {
            type: 'mdxJsxFlowElement',
            name: 'TabSection',
            attributes: [
              { type: 'mdxJsxAttribute', name: 'name', value: 'Develop' },
              { type: 'mdxJsxAttribute', name: 'id', value: 'develop' },
            ],
            children: [p('Develop content')],
          },
        ],
      },
    ]);
  });

  it('keeps other h2 headings inside the current tab', () => {
    const tree = run([h2('Design'), h2('Usage'), p('Text')]);
    const [tabs] = tree.children as unknown as {
      children: { children: Node[] }[];
    }[];

    expect(tabs.children[0].children).toEqual([h2('Usage'), p('Text')]);
  });

  it('wraps the content of pages without tabs after the title', () => {
    const title = { ...h2('Principles'), tagName: 'h1' };
    const esm = { type: 'mdxjsEsm', value: 'export const meta = {}' };
    const tree = run([esm, title, h2('Consistency'), p('Text')]);

    expect(tree.children).toEqual([
      esm,
      title,
      {
        type: 'mdxJsxFlowElement',
        name: 'PageSections',
        attributes: [],
        children: [h2('Consistency'), p('Text')],
      },
    ]);
  });

  it('leaves pages with only a title unchanged', () => {
    const title = { ...h2('Contact'), tagName: 'h1' };

    expect(run([title]).children).toEqual([title]);
  });
});
