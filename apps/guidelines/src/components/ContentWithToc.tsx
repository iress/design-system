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
  levels,
}: {
  children?: ReactNode;
  /** Add space above, e.g. below a tab bar */
  offset?: boolean;
  /** Heading levels the table of contents lists */
  levels?: ('h2' | 'h3')[];
}) {
  const pt = offset ? 'spacing.4' : undefined;
  return (
    <IressRow gutter="lg">
      <IressCol className="content-with-toc__content" pt={pt}>
        {children}
      </IressCol>
      <IressCol
        className="content-with-toc__toc"
        hideBelow="xl"
        pt={offset ? 'spacing.4' : 'spacing.6'}
      >
        <aside className="content-with-toc__toc-inner">
          <TableOfContents levels={levels} />
        </aside>
      </IressCol>
    </IressRow>
  );
}

/**
 * Content of a page without Design/Develop/Specifications tabs.
 * `rehypeTabSections` wraps everything after the page title in this. These
 * pages can be long (e.g. migration guides), so only h2s are listed.
 */
export function PageSections({ children }: { children?: ReactNode }) {
  return <ContentWithToc levels={['h2']}>{children}</ContentWithToc>;
}
