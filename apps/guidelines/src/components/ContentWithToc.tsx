import type { ReactNode } from 'react';
import { IressCol, IressRow } from '@iress-oss/ids-components';
import { TableOfContents } from './TableOfContents';
import './ContentWithToc.css';

/**
 * Page content with the "On this page" table of contents in a column beside
 * it, hidden below the xl breakpoint. Used by `TabbedSections` for tabbed
 * pages, and by `PageSections` for the rest.
 */
export function ContentWithToc({
  children,
  offset = false,
}: {
  children?: ReactNode;
  /** Add space above, e.g. below a tab bar */
  offset?: boolean;
}) {
  const pt = offset ? 'spacing.4' : undefined;
  return (
    <IressRow gutter="lg">
      <IressCol className="content-with-toc__content" pt={pt}>
        {children}
      </IressCol>
      <IressCol className="content-with-toc__toc" hideBelow="xl" pt={pt}>
        <aside className="content-with-toc__toc-inner">
          <TableOfContents />
        </aside>
      </IressCol>
    </IressRow>
  );
}

/**
 * Content of a page without Design/Develop/Specifications tabs.
 * `rehypeTabSections` wraps everything after the page title in this.
 */
export function PageSections({ children }: { children?: ReactNode }) {
  return <ContentWithToc>{children}</ContentWithToc>;
}
