import { act, fireEvent, render, screen } from '@testing-library/react';
import { TableOfContents } from './TableOfContents';

vi.mock('@tanstack/react-router', () => ({
  useRouterState: () => '/foundations/accessibility',
}));

/** A scrollable page like the site's, with headings at the given offsets */
function Page({
  headings,
  levels,
}: {
  headings: [tag: 'h2' | 'h3', id: string, text: string][];
  levels?: ('h2' | 'h3')[];
}) {
  return (
    <div data-testid="scroller" style={{ overflowY: 'auto' }}>
      <main id="main-content">
        {headings.map(([Tag, id, text]) => (
          <Tag key={id} id={id}>
            {text}
          </Tag>
        ))}
        <TableOfContents levels={levels} />
      </main>
    </div>
  );
}

const HEADINGS: [tag: 'h2' | 'h3', id: string, text: string][] = [
  ['h2', 'usage', 'Usage'],
  ['h3', 'examples', 'Examples'],
  ['h2', 'testing', 'Testing'],
];

function placeHeading(id: string, top: number) {
  vi.spyOn(
    document.getElementById(id)!,
    'getBoundingClientRect',
  ).mockReturnValue({ top, bottom: top + 20 } as DOMRect);
}

async function scan() {
  await act(async () => {
    vi.advanceTimersByTime(200);
  });
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('TableOfContents', () => {
  it('lists h2 and h3 headings by default', async () => {
    render(<Page headings={HEADINGS} />);
    await scan();

    expect(screen.getByRole('navigation')).toHaveTextContent(
      /Usage.*Examples.*Testing/,
    );
  });

  it('lists only the given heading levels', async () => {
    render(<Page headings={HEADINGS} levels={['h2']} />);
    await scan();

    expect(screen.getByRole('navigation')).not.toHaveTextContent('Examples');
  });

  it('renders nothing with fewer than two headings', async () => {
    render(<Page headings={[['h2', 'usage', 'Usage']]} />);
    await scan();

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('skips headings in hidden tabs', async () => {
    render(
      <div style={{ overflowY: 'auto' }}>
        <main id="main-content">
          <h2 id="a">A</h2>
          <h2 id="b">B</h2>
          <div hidden>
            <h2 id="c">C</h2>
          </div>
          <TableOfContents />
        </main>
      </div>,
    );
    await scan();

    expect(screen.getByRole('navigation')).not.toHaveTextContent('C');
  });

  it('highlights the heading the page has scrolled to, and back again', async () => {
    render(<Page headings={HEADINGS} levels={['h2']} />);
    await scan();
    const scroller = screen.getByTestId('scroller');
    vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue({
      top: 0,
    } as DOMRect);

    placeHeading('usage', -500);
    placeHeading('testing', 50);
    fireEvent.scroll(scroller);
    expect(screen.getByRole('button', { name: 'Testing' })).toHaveAttribute(
      'aria-current',
      'true',
    );

    placeHeading('usage', 0);
    placeHeading('testing', 600);
    fireEvent.scroll(scroller);
    expect(screen.getByRole('button', { name: 'Usage' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('scrolls to a heading when it is clicked', async () => {
    render(<Page headings={HEADINGS} levels={['h2']} />);
    await scan();
    const scroller = screen.getByTestId('scroller');
    const scrollBy = vi.fn();
    scroller.scrollBy = scrollBy;
    vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue({
      top: 0,
    } as DOMRect);
    placeHeading('testing', 300);

    fireEvent.click(screen.getByRole('button', { name: 'Testing' }));

    expect(scrollBy).toHaveBeenCalledWith({ top: 280, behavior: 'smooth' });
    expect(screen.getByRole('button', { name: 'Testing' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('keeps the highlighted heading in view when the list scrolls', async () => {
    render(<Page headings={HEADINGS} levels={['h2']} />);
    const scroller = screen.getByTestId('scroller');
    scroller.scrollBy = vi.fn();
    vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue({
      top: 0,
    } as DOMRect);
    // Start at the top, so Usage is highlighted
    placeHeading('usage', 0);
    placeHeading('testing', 600);
    await scan();

    const nav = screen.getByRole('navigation');
    Object.defineProperty(nav, 'scrollHeight', { value: 500 });
    Object.defineProperty(nav, 'clientHeight', { value: 100 });
    // jsdom ignores writes to scrollTop
    Object.defineProperty(nav, 'scrollTop', { value: 0, writable: true });
    vi.spyOn(nav, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 100,
    } as DOMRect);
    const item = screen.getByRole('button', { name: 'Testing' });
    vi.spyOn(item, 'getBoundingClientRect').mockReturnValue({
      top: 300,
      bottom: 320,
    } as DOMRect);

    fireEvent.click(item);

    expect(nav.scrollTop).toBe(250);
  });

  it('renders nothing outside a page', async () => {
    render(<TableOfContents />);
    await scan();

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('skips headings that are hidden with display: none', async () => {
    render(
      <div style={{ overflowY: 'scroll' }}>
        <main id="main-content">
          <h2 id="a">A</h2>
          <h2 id="b">B</h2>
          <h2 id="c" style={{ display: 'none' }}>
            C
          </h2>
          <TableOfContents />
        </main>
      </div>,
    );
    await scan();

    expect(screen.getByRole('navigation')).not.toHaveTextContent('C');
  });

  it('keeps the highlight when the page rescans', async () => {
    render(<Page headings={HEADINGS} levels={['h2']} />);
    await scan();
    const scroller = screen.getByTestId('scroller');
    scroller.scrollBy = vi.fn();
    fireEvent.click(screen.getByRole('button', { name: 'Usage' }));

    // Any style change in the page triggers a rescan
    await act(async () => {
      document.getElementById('testing')!.style.color = 'red';
      await Promise.resolve();
      vi.advanceTimersByTime(100);
    });

    expect(screen.getByRole('button', { name: 'Usage' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it("doesn't scroll the list when the highlighted heading is visible", async () => {
    render(<Page headings={HEADINGS} levels={['h2']} />);
    const scroller = screen.getByTestId('scroller');
    scroller.scrollBy = vi.fn();
    vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue({
      top: 0,
    } as DOMRect);
    placeHeading('usage', 0);
    placeHeading('testing', 600);
    await scan();
    const nav = screen.getByRole('navigation');
    Object.defineProperty(nav, 'scrollHeight', { value: 500 });
    Object.defineProperty(nav, 'clientHeight', { value: 100 });
    Object.defineProperty(nav, 'scrollTop', { value: 0, writable: true });
    vi.spyOn(nav, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 100,
    } as DOMRect);
    const item = screen.getByRole('button', { name: 'Testing' });
    vi.spyOn(item, 'getBoundingClientRect').mockReturnValue({
      top: 40,
      bottom: 60,
    } as DOMRect);

    fireEvent.click(item);

    expect(nav.scrollTop).toBe(0);
  });

  it('does nothing on click when the page has no scroll container', async () => {
    render(
      <main id="main-content">
        <h2 id="a">A</h2>
        <h2 id="b">B</h2>
        <TableOfContents />
      </main>,
    );
    await scan();

    fireEvent.click(screen.getByRole('button', { name: 'B' }));

    expect(screen.getByRole('button', { name: 'B' })).not.toHaveAttribute(
      'aria-current',
      'true',
    );
  });
});
