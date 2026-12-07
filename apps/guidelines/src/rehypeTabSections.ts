export const TAB_NAMES = ['Design', 'Develop', 'Specifications'];

interface Node {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
}

interface JsxNode extends Node {
  type: 'mdxJsxFlowElement';
  name: string;
  attributes: { type: 'mdxJsxAttribute'; name: string; value: string }[];
  children: Node[];
}

function textOf(node: Node): string {
  if (node.type === 'text') return node.value ?? '';
  return (node.children ?? []).map(textOf).join('');
}

function isTabHeading(node: Node): boolean {
  return (
    node.type === 'element' &&
    node.tagName === 'h2' &&
    TAB_NAMES.includes(textOf(node).trim())
  );
}

function jsx(
  name: string,
  attributes: Record<string, string>,
  children: Node[] = [],
): JsxNode {
  return {
    type: 'mdxJsxFlowElement',
    name,
    attributes: Object.entries(attributes).map(([key, value]) => ({
      type: 'mdxJsxAttribute',
      name: key,
      value,
    })),
    children,
  };
}

/**
 * Rehype plugin that groups everything from the first top-level
 * `## Design`, `## Develop` or `## Specifications` heading onwards into:
 *
 * ```jsx
 * <TabbedSections>
 *   <TabSection name="Design" id="design">…</TabSection>
 *   …
 * </TabbedSections>
 * ```
 *
 * so the tabs and their layout are rendered by React components rather than
 * by editing the DOM after render. Content before the first tab heading is
 * left in place. Run after rehype-slug so the headings have ids.
 */
export function rehypeTabSections() {
  return (tree: Node) => {
    const children = tree.children ?? [];
    const first = children.findIndex(isTabHeading);
    if (first === -1) return;

    const esm: Node[] = [];
    const sections: JsxNode[] = [];
    for (const node of children.slice(first)) {
      // Imports and exports must stay at the top level
      if (node.type === 'mdxjsEsm') {
        esm.push(node);
      } else if (isTabHeading(node)) {
        const name = textOf(node).trim();
        const id = node.properties?.id;
        sections.push(
          jsx('TabSection', typeof id === 'string' ? { name, id } : { name }),
        );
      } else {
        sections[sections.length - 1].children.push(node);
      }
    }

    tree.children = [
      ...children.slice(0, first),
      ...esm,
      jsx('TabbedSections', {}, sections),
    ];
  };
}
