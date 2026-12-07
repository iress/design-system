import { Children, isValidElement, useEffect } from 'react';
import type { ReactNode } from 'react';

export const SITE_TITLE = 'IDS Guidelines';

/** The browser tab title for a page, e.g. "Button | IDS Guidelines" */
export function formatPageTitle(title?: string) {
  const name = title?.trim();
  return name ? `${name} | ${SITE_TITLE}` : SITE_TITLE;
}

/** The plain text of rendered content, e.g. an h1 containing inline code */
export function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return `${node}`;
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return textOf(node.props.children);
  }
  if (Array.isArray(node)) return Children.toArray(node).map(textOf).join('');
  return '';
}

/** Sets the browser tab title while the calling page is shown */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = formatPageTitle(title);
  }, [title]);
}
