import { withStorybookBranch } from './storybookUrl';

interface Node {
  type: string;
  properties?: Record<string, unknown>;
  attributes?: { type: string; name?: string; value?: unknown }[];
  children?: Node[];
}

/**
 * Rehype plugin that points IDS Chromatic Storybook links in MDX at the
 * branch the site is built from. Covers markdown links (`[text](url)`) and
 * `href` attributes on JSX such as `<IressButton href="...">`.
 */
export function rehypeStorybookBranch({ branch }: { branch: string }) {
  const visit = (node: Node) => {
    if (typeof node.properties?.href === 'string') {
      node.properties.href = withStorybookBranch(node.properties.href, branch);
    }

    node.attributes?.forEach((attribute) => {
      if (
        attribute.type === 'mdxJsxAttribute' &&
        attribute.name === 'href' &&
        typeof attribute.value === 'string'
      ) {
        attribute.value = withStorybookBranch(attribute.value, branch);
      }
    });

    node.children?.forEach(visit);
  };

  return (tree: Node) => visit(tree);
}
