import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Search } from './Search';

const pagefind = vi.hoisted(() => ({
  options: vi.fn(),
  init: vi.fn(),
  search: vi.fn(),
}));

vi.mock('/pagefind/pagefind.js', () => pagefind);

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    to,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

/** Pagefind results, each with a URL like `/#/components/button` */
const results = (
  ...pages: { url: string; title?: string; excerpt?: string }[]
) => ({
  results: pages.map(({ url, title, excerpt }) => ({
    data: async () => ({ url, excerpt, meta: title ? { title } : undefined }),
  })),
});

const searchInput = () =>
  screen.getByRole('combobox', { name: 'Search guidelines' });

beforeEach(() => {
  pagefind.search.mockReset();
});

describe('Search', () => {
  it('shows matching pages with their excerpts', async () => {
    pagefind.search.mockResolvedValue(
      results(
        {
          url: '/#/components/button',
          title: 'Button',
          excerpt: 'Use a <mark>button</mark> for actions',
        },
        { url: '/#/patterns/form' },
      ),
    );
    render(<Search />);

    await userEvent.type(searchInput(), 'button');

    const button = await screen.findByRole('option', { name: /Button/ });
    expect(button).toHaveAttribute('href', '/components/button');
    expect(screen.getByText('button', { selector: 'mark' })).toBeVisible();
    // Without a title, the page path is shown instead
    expect(
      screen.getByRole('option', { name: '/patterns/form' }),
    ).toBeInTheDocument();
    expect(pagefind.search).toHaveBeenLastCalledWith('button');
    expect(pagefind.options).toHaveBeenCalledWith({ excerptLength: 15 });
  });

  it('says when nothing matches', async () => {
    pagefind.search.mockResolvedValue(results());
    render(<Search />);

    await userEvent.type(searchInput(), 'zzz');

    expect(await screen.findByRole('status')).toHaveTextContent(
      'No results found',
    );
  });

  it('says when search is unavailable', async () => {
    pagefind.search.mockRejectedValue(new Error('Index not built'));
    render(<Search />);

    await userEvent.type(searchInput(), 'button');

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Search unavailable',
    );
  });

  it('clears the results when the search is cleared', async () => {
    pagefind.search.mockResolvedValue(
      results({ url: '/#/components/button', title: 'Button' }),
    );
    render(<Search />);

    await userEvent.type(searchInput(), 'b');
    expect(
      await screen.findByRole('option', { name: 'Button' }),
    ).toBeInTheDocument();

    await userEvent.clear(searchInput());

    await waitFor(() =>
      expect(
        screen.queryByRole('option', { name: 'Button' }),
      ).not.toBeInTheDocument(),
    );
    expect(pagefind.search).toHaveBeenCalledTimes(1);
  });

  it('moves focus to the page content after choosing a result', async () => {
    pagefind.search.mockResolvedValue(
      results({ url: '/#/components/button', title: 'Button' }),
    );
    render(
      <>
        <Search />
        <main data-pagefind-body tabIndex={-1} />
      </>,
    );

    const focus = vi.spyOn(screen.getByRole('main'), 'focus');

    await userEvent.type(searchInput(), 'button');
    await userEvent.click(
      await screen.findByRole('option', { name: 'Button' }),
    );

    expect(focus).toHaveBeenCalledWith({
      focusVisible: false,
      preventScroll: true,
    });
  });

  it('leaves focus alone when a result opens elsewhere', async () => {
    pagefind.search.mockResolvedValue(
      results({ url: '/#/components/button', title: 'Button' }),
    );
    render(
      <>
        <Search />
        <main data-pagefind-body tabIndex={-1} />
      </>,
    );

    const focus = vi.spyOn(screen.getByRole('main'), 'focus');

    const user = userEvent.setup();
    await user.type(searchInput(), 'button');
    // Hold Cmd while clicking, as when opening a link in a new tab
    await user.keyboard('{Meta>}');
    await user.click(await screen.findByRole('option', { name: 'Button' }));

    expect(focus).not.toHaveBeenCalled();
  });

  it.each([
    ['Ctrl', '{Control>}k{/Control}'],
    ['Cmd', '{Meta>}k{/Meta}'],
  ])('focuses the search with %s+K', async (_name, keys) => {
    render(<Search />);

    await userEvent.keyboard(keys);

    expect(searchInput()).toHaveFocus();
  });

  it('ignores K without a modifier', async () => {
    render(<Search />);

    await userEvent.keyboard('k');

    expect(searchInput()).not.toHaveFocus();
  });
});
