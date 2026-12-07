import { rehypePageHeading } from './rehypePageHeading';

const h1 = { type: 'element', tagName: 'h1', children: [] };
const p = { type: 'element', tagName: 'p', children: [] };

describe('rehypePageHeading', () => {
  it('wraps the first h1 in PageHeading', () => {
    const tree = { type: 'root', children: [p, h1, { ...h1 }] };
    rehypePageHeading()(tree);

    expect(tree.children).toEqual([
      p,
      {
        type: 'mdxJsxFlowElement',
        name: 'PageHeading',
        attributes: [],
        children: [h1],
      },
      h1,
    ]);
  });

  it('leaves pages without an h1 unchanged', () => {
    const tree = { type: 'root', children: [p] };
    rehypePageHeading()(tree);

    expect(tree.children).toEqual([p]);
  });
});
