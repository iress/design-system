import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  IressButton,
  IressCol,
  IressIcon,
  IressRow,
  IressTab,
  IressTabSet,
} from '@iress-oss/ids-components';
import { SECTION_EVENT, getSectionFromUrl } from '../sectionLinks';
import { TableOfContents } from './TableOfContents';
import './TabbedSections.css';

interface TabSectionProps {
  /** Tab label: Design, Develop or Specifications */
  name: string;
  /** Id of the original `##` heading, so `?section=design` still works */
  id?: string;
  children?: ReactNode;
}

const ActiveTabContext = createContext<string | undefined>(undefined);

function getTabFromUrl(tabNames: string[]): number {
  const params = new URLSearchParams(window.location.hash.split('?')[1] ?? '');
  const tab = params.get('tab')?.toLowerCase();
  const index = tabNames.findIndex((name) => name.toLowerCase() === tab);
  return index >= 0 ? index : 0;
}

/** Index of the tab containing the heading, or -1 if it is not in a tab. */
function getSectionTabIndex(
  container: HTMLElement | null,
  section: string,
  tabNames: string[],
): number {
  const el = container?.querySelector<HTMLElement>(`#${CSS.escape(section)}`);
  const name =
    el?.closest<HTMLElement>('[data-tab-section]')?.dataset.tabSection;
  return name ? tabNames.indexOf(name) : -1;
}

/**
 * Content for one tab. All sections stay mounted so embedded stories keep
 * their state; inactive ones are hidden.
 */
export function TabSection({ name, id, children }: TabSectionProps) {
  const activeTab = useContext(ActiveTabContext);
  return (
    <div id={id} data-tab-section={name} hidden={activeTab !== name}>
      {children}
    </div>
  );
}

/**
 * Design/Develop/Specifications tabs for a guidelines page, with the
 * "On this page" table of contents beside the tab content.
 *
 * MDX pages don't use this directly: `rehypeTabSections` wraps the content
 * after the first tab heading in it at build time. The selected tab syncs
 * with the URL (`?tab=design`), and `?section=<heading-id>` selects the tab
 * containing that heading (`TabbedContent` does the scrolling).
 */
export function TabbedSections({ children }: { children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const tabNames = Children.toArray(children)
    .filter(isValidElement<TabSectionProps>)
    .map((child) => child.props.name);
  const tabKey = tabNames.join('|');
  const [selected, setSelected] = useState(() => getTabFromUrl(tabNames));
  const [storybookUrl, setStorybookUrl] = useState<string>();

  // A section in the URL wins over the tab in the URL
  useLayoutEffect(() => {
    const section = getSectionFromUrl();
    const index = section
      ? getSectionTabIndex(ref.current, section, tabNames)
      : -1;
    setSelected(index >= 0 ? index : getTabFromUrl(tabNames));
    // tabKey changes when tabNames does
  }, [tabKey]);

  // Same-page section links, and tab or section changes in the URL
  useEffect(() => {
    const showSection = (section: string | undefined) => {
      if (!section) return;
      const index = getSectionTabIndex(ref.current, section, tabNames);
      if (index >= 0) setSelected(index);
    };
    const onSection = (e: Event) =>
      showSection((e as CustomEvent<string>).detail);
    const onHashChange = () => {
      const section = getSectionFromUrl();
      if (section) showSection(section);
      else setSelected(getTabFromUrl(tabNames));
    };
    window.addEventListener(SECTION_EVENT, onSection);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener(SECTION_EVENT, onSection);
      window.removeEventListener('hashchange', onHashChange);
    };
    // tabKey changes when tabNames does
  }, [tabKey]);

  // The Metadata block above the tabs links to the component's Storybook docs
  useEffect(() => {
    const link = ref.current
      ?.closest('article')
      ?.querySelector<HTMLAnchorElement>('a[href*="chromatic.com"]');
    setStorybookUrl(link?.href);
  }, [tabKey]);

  const selectTab = (index: number) => {
    setSelected(index);
    const tab = tabNames[index];
    if (!tab) return;
    const basePath = window.location.hash.split('?')[0];
    window.history.replaceState(
      null,
      '',
      `${basePath}?tab=${tab.toLowerCase()}`,
    );
  };

  return (
    <ActiveTabContext.Provider value={tabNames[selected]}>
      <div ref={ref}>
        <IressTabSet
          selected={selected}
          onChange={(e) => selectTab(e.index)}
          mt="spacing.4"
          append={
            storybookUrl && (
              <IressButton
                href={storybookUrl}
                target="_blank"
                rel="noopener noreferrer"
                mode="muted"
                append={<IressIcon name="menu_book" />}
              >
                Storybook (API reference)
              </IressButton>
            )
          }
        >
          {tabNames.map((name) => (
            <IressTab key={name} label={name} />
          ))}
        </IressTabSet>
        <IressRow gutter="lg">
          <IressCol className="tabbed-sections__content" pt="spacing.4">
            {children}
          </IressCol>
          <IressCol
            className="tabbed-sections__toc"
            hideBelow="xl"
            pt="spacing.4"
          >
            <aside className="tabbed-sections__toc-inner">
              <TableOfContents />
            </aside>
          </IressCol>
        </IressRow>
      </div>
    </ActiveTabContext.Provider>
  );
}
