import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { TabbedContent } from './TabbedContent';
import { TabbedSections, TabSection } from './TabbedSections';
import { navigateToSection } from '../sectionLinks';

const { scrollToSection } = vi.hoisted(() => ({ scrollToSection: vi.fn() }));

vi.mock('../sectionLinks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../sectionLinks')>()),
  scrollToSection,
}));

vi.mock('./TableOfContents', () => ({
  TableOfContents: () => <nav className="toc">On this page</nav>,
}));

vi.mock('@iress-oss/ids-components', () => ({
  IressTabSet: ({
    children,
    selected,
    onChange,
  }: {
    children: React.ReactElement<{ label: string }>[];
    selected?: number;
    onChange?: (e: { index: number }) => void;
  }) => (
    <div role="tablist">
      {children.map((child, index) => (
        <button
          key={child.props.label}
          role="tab"
          aria-selected={selected === index}
          onClick={() => onChange?.({ index })}
        >
          {child.props.label}
        </button>
      ))}
    </div>
  ),
  IressTab: () => null,
  IressButton: () => null,
  IressIcon: () => null,
  IressRow: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  IressCol: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

/** What an MDX page with tabs compiles to, after rehypeTabSections */
function Page() {
  return (
    <TabbedContent>
      <p>Intro</p>
      <TabbedSections>
        <TabSection name="Design" id="design">
          <h4 id="avoid-using-disabled">Avoid using disabled</h4>
        </TabSection>
        <TabSection name="Develop" id="develop">
          <h4 id="loading">Loading</h4>
        </TabSection>
        <TabSection name="Specifications" id="specifications">
          <h3 id="behaviour">Behaviour</h3>
        </TabSection>
      </TabbedSections>
    </TabbedContent>
  );
}

async function flushFrames() {
  await act(async () => {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  });
}

function expectSelected(name: string) {
  expect(screen.getByRole('tab', { name })).toHaveAttribute(
    'aria-selected',
    'true',
  );
}

describe('TabbedContent', () => {
  beforeEach(() => {
    scrollToSection.mockClear();
  });

  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('shows the first tab by default, with the intro above the tabs', () => {
    render(<Page />);

    expectSelected('Design');
    expect(screen.getByText('Intro')).toBeVisible();
    expect(screen.getByText('Avoid using disabled')).toBeVisible();
    expect(screen.getByText('Loading')).not.toBeVisible();
  });

  it('shows the tab from the URL', () => {
    window.history.replaceState(null, '', '/#/components/button?tab=develop');
    render(<Page />);

    expectSelected('Develop');
    expect(screen.getByText('Loading')).toBeVisible();
    expect(screen.getByText('Avoid using disabled')).not.toBeVisible();
  });

  it('updates the URL when a tab is selected', () => {
    window.history.replaceState(null, '', '/#/components/button');
    render(<Page />);

    fireEvent.click(screen.getByRole('tab', { name: 'Develop' }));

    expectSelected('Develop');
    expect(window.location.hash).toBe('#/components/button?tab=develop');
  });

  it('opens the tab containing the section from the URL and scrolls to it', async () => {
    window.history.replaceState(
      null,
      '',
      '/#/components/button?tab=develop&section=avoid-using-disabled',
    );
    render(<Page />);
    await flushFrames();

    expectSelected('Design');
    expect(screen.getByText('Avoid using disabled')).toBeVisible();
    expect(scrollToSection).toHaveBeenCalledWith('avoid-using-disabled');
  });

  it('switches tab and scrolls for same-page section links', async () => {
    window.history.replaceState(null, '', '/#/components/button?tab=develop');
    render(<Page />);
    await flushFrames();
    expect(scrollToSection).not.toHaveBeenCalled();

    act(() => navigateToSection('avoid-using-disabled'));
    await flushFrames();

    expectSelected('Design');
    expect(screen.getByText('Avoid using disabled')).toBeVisible();
    expect(scrollToSection).toHaveBeenCalledWith('avoid-using-disabled');
  });

  it('scrolls again when the same section link is clicked twice', async () => {
    window.history.replaceState(null, '', '/#/components/button');
    render(<Page />);

    act(() => navigateToSection('loading'));
    await flushFrames();
    act(() => navigateToSection('loading'));
    await flushFrames();

    expect(scrollToSection).toHaveBeenCalledTimes(2);
  });

  it('does not scroll back to a section after the user changes tab', async () => {
    window.history.replaceState(
      null,
      '',
      '/#/components/button?section=loading',
    );
    render(<Page />);
    await flushFrames();
    expect(scrollToSection).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('tab', { name: 'Design' }));
    await flushFrames();

    expect(scrollToSection).toHaveBeenCalledTimes(1);
    expect(window.location.hash).toBe('#/components/button?tab=design');
  });

  it('ignores sections that are not on the page', async () => {
    window.history.replaceState(null, '', '/#/components/button?tab=develop');
    render(<Page />);

    act(() => navigateToSection('missing'));
    await flushFrames();

    expectSelected('Develop');
    expect(scrollToSection).not.toHaveBeenCalled();
  });

  it('scrolls to sections on pages without tabs', async () => {
    window.history.replaceState(
      null,
      '',
      '/#/foundations/principles?section=consistency',
    );
    render(
      <TabbedContent>
        <h2 id="consistency">Consistency</h2>
      </TabbedContent>,
    );
    await flushFrames();

    expect(scrollToSection).toHaveBeenCalledWith('consistency');
  });

  it('shows the table of contents beside the tabs, including on Specifications', () => {
    window.history.replaceState(
      null,
      '',
      '/#/components/button?tab=design&section=behaviour',
    );
    render(<Page />);

    expectSelected('Specifications');
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });

  it('does not show the table of contents on pages without tabs', () => {
    render(
      <TabbedContent>
        <h2 id="consistency">Consistency</h2>
      </TabbedContent>,
    );

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});
