import { useEffect, useState, type ReactNode } from 'react';
import {
  SECTION_EVENT,
  getSectionFromUrl,
  scrollToSection,
} from '../sectionLinks';

/**
 * Wraps a guidelines page and scrolls to the heading in `?section=<id>`, on
 * load and for same-page section links. On tabbed pages, `TabbedSections`
 * switches to the tab containing the heading first; this waits a frame so
 * the heading is visible before scrolling.
 */
export function TabbedContent({ children }: { children: ReactNode }) {
  // A new object per request so repeated clicks on the same link still scroll
  const [request, setRequest] = useState<{ id: string } | undefined>(() => {
    const section = getSectionFromUrl();
    return section ? { id: section } : undefined;
  });

  useEffect(() => {
    if (!request) return;
    const frame = requestAnimationFrame(() => scrollToSection(request.id));
    return () => cancelAnimationFrame(frame);
  }, [request]);

  useEffect(() => {
    const goTo = (section: string | undefined) => {
      if (section && document.getElementById(section)) {
        setRequest({ id: section });
      }
    };
    const onSection = (e: Event) => goTo((e as CustomEvent<string>).detail);
    const onHashChange = () => goTo(getSectionFromUrl());
    window.addEventListener(SECTION_EVENT, onSection);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener(SECTION_EVENT, onSection);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  return <>{children}</>;
}
