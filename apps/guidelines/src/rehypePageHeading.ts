interface Node {
  type: string;
  tagName?: string;
  children?: Node[];
}

/**
 * Rehype plugin that wraps the first top-level h1 of an MDX page in
 * `<PageHeading>`, so the "Copy page" button can sit beside the title.
 */
export function rehypePageHeading() {
  return (tree: Node) => {
    const children = tree.children ?? [];
    const index = children.findIndex(
      (node) => node.type === 'element' && node.tagName === 'h1',
    );
    if (index === -1) return;
    children[index] = {
      type: 'mdxJsxFlowElement',
      name: 'PageHeading',
      attributes: [],
      children: [children[index]],
    } as Node;
  };
}
