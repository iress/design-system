import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouterState } from '@tanstack/react-router';
import {
  IressMenu,
  IressMenuItem,
  IressMenuHeading,
  IressPanel,
} from '@iress-oss/ids-components';
import './TableOfContents.css';

interface TocEntry {
  id: string;
  text: string;
  level: number;
}

/**
 * Reads h2/h3 headings from the main content area and renders a
 * table of contents using IressMenu, styled like the Storybook "Jump to"
 * panel. Rendered by ContentWithToc next to the page content,
 * which hides it below the xl breakpoint.
 */
export function TableOfContents({
  levels = ['h2', 'h3'],
}: {
  /** Heading levels to list */
  levels?: ('h2' | 'h3')[];
}) {
  const selector = levels.map((level) => `${level}[id]`).join(', ');
  const [headings, setHeadings] = useState<TocEntry[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const rescanTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const navRef = useRef<HTMLElement>(null);

  // Keep the highlighted heading visible when the list scrolls
  useEffect(() => {
    const nav = navRef.current;
    const item = nav?.querySelector<HTMLElement>(
      `[data-toc-id="${CSS.escape(activeId)}"]`,
    );
    if (!nav || !item || nav.scrollHeight <= nav.clientHeight) return;
    const list = nav.getBoundingClientRect();
    const box = item.getBoundingClientRect();
    if (box.top < list.top || box.bottom > list.bottom) {
      nav.scrollTop += box.top - list.top - nav.clientHeight / 2;
    }
  }, [activeId]);

  const getScrollContainer = useCallback((): HTMLElement | null => {
    const main = document.getElementById('main-content');
    if (!main) return null;
    let el = main.parentElement;
    while (el) {
      const style = getComputedStyle(el);
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
        return el;
      }
      el = el.parentElement;
    }
    return null;
  }, []);

  const scanHeadings = useCallback(() => {
    const main = document.getElementById('main-content');
    if (!main) return;

    const elements = main.querySelectorAll(selector);
    const entries: TocEntry[] = [];
    elements.forEach((el) => {
      const htmlEl = el as HTMLElement;
      if (htmlEl.style.display === 'none') return;
      if (htmlEl.closest('[style*="display: none"], [hidden]')) return;
      entries.push({
        id: el.id,
        text: el.textContent?.trim() ?? '',
        level: el.tagName === 'H2' ? 2 : 3,
      });
    });
    // Rescans run on any style change in the page, so keep the current list
    // and highlight unless the headings actually changed
    const key = entries.map((entry) => entry.id).join('|');
    setHeadings((prev) =>
      prev.map((entry) => entry.id).join('|') === key ? prev : entries,
    );
    setActiveId((prev) =>
      entries.some((entry) => entry.id === prev)
        ? prev
        : (entries[0]?.id ?? ''),
    );
  }, [selector]);

  // Extract headings after render, re-scan on tab change
  useEffect(() => {
    const timer = setTimeout(scanHeadings, 150);

    const main = document.getElementById('main-content');
    if (main) {
      const observer = new MutationObserver(() => {
        clearTimeout(rescanTimer.current);
        rescanTimer.current = setTimeout(scanHeadings, 50);
      });
      observer.observe(main, {
        attributes: true,
        subtree: true,
        attributeFilter: ['style', 'hidden'],
      });
      return () => {
        clearTimeout(timer);
        clearTimeout(rescanTimer.current);
        observer.disconnect();
      };
    }

    return () => clearTimeout(timer);
  }, [pathname, scanHeadings]);

  // Scroll spy
  useEffect(() => {
    if (headings.length === 0) return;

    const scrollContainer = getScrollContainer();
    if (!scrollContainer) return;

    const handleScroll = () => {
      const containerTop = scrollContainer.getBoundingClientRect().top;
      const offset = 120;

      let current = headings[0]?.id ?? '';
      for (const heading of headings) {
        const el = document.getElementById(heading.id);
        if (el) {
          const elTop = el.getBoundingClientRect().top - containerTop;
          if (elTop <= offset) {
            current = heading.id;
          }
        }
      }
      setActiveId(current);
    };

    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => scrollContainer.removeEventListener('scroll', handleScroll);
  }, [headings, getScrollContainer]);

  const scrollToHeading = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      const scrollContainer = getScrollContainer();
      if (el && scrollContainer) {
        const containerTop = scrollContainer.getBoundingClientRect().top;
        const elTop = el.getBoundingClientRect().top - containerTop;
        scrollContainer.scrollBy({ top: elTop - 20, behavior: 'smooth' });
        setActiveId(id);
      }
    },
    [getScrollContainer],
  );

  // Only show when there's enough to navigate
  if (headings.length < 2) return null;

  return (
    <nav className="toc" ref={navRef}>
      <IressPanel px="none" py="sm">
        <IressMenuHeading>On this page</IressMenuHeading>
        <IressMenu variant="side" width="12/12">
          {headings.map((heading) => (
            <IressMenuItem
              key={heading.id}
              selected={activeId === heading.id}
              data-toc-id={heading.id}
              onClick={() => scrollToHeading(heading.id)}
            >
              {heading.text}
            </IressMenuItem>
          ))}
        </IressMenu>
      </IressPanel>
    </nav>
  );
}
