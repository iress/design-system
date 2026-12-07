import type { ReactNode } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { IressInline } from '@iress-oss/ids-components';
import { CopyPageButton } from './CopyPageButton';
import { textOf, usePageTitle } from '../pageTitle';

/**
 * The page's `# Title`, with the "Copy page" button beside it. It also sets
 * the browser tab title to the heading text.
 * `rehypePageHeading` wraps each MDX page's first h1 in this at build time.
 */
export function PageHeading({ children }: { children?: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  usePageTitle(textOf(children));
  return (
    <IressInline
      className="page-heading"
      horizontalAlign="between"
      verticalAlign="middle"
      gap="md"
    >
      {children}
      <CopyPageButton page={pathname.replace(/^\/|\/$/g, '')} />
    </IressInline>
  );
}
