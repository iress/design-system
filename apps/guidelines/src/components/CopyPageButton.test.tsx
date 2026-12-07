import { act, fireEvent, render, screen } from '@testing-library/react';
import { CopyPageButton, RESET_MS, getMarkdownUrl } from './CopyPageButton';

const BUTTON_URL =
  'https://raw.githubusercontent.com/iress/design-system/main/packages/components/.ai/components/button.md';

const writeText = vi.fn();

beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  Object.assign(navigator, { clipboard: { writeText } });
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok: true, text: async () => '# Button' }),
  );
});

afterEach(() => vi.unstubAllGlobals());

describe('getMarkdownUrl', () => {
  it('points at the raw markdown file on GitHub', () => {
    expect(getMarkdownUrl('components/button')).toBe(BUTTON_URL);
  });

  it('is undefined for pages without a markdown version', () => {
    expect(getMarkdownUrl('contact')).toBeUndefined();
  });
});

describe('CopyPageButton', () => {
  it('copies the page markdown and opens the popover with a link to the file', async () => {
    render(<CopyPageButton page="components/button" />);

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: 'Copy content for AI' }),
      );
    });

    expect(fetch).toHaveBeenCalledWith(BUTTON_URL);
    expect(writeText).toHaveBeenCalledWith('# Button');
    expect(
      await screen.findByRole('menuitem', { name: /Copied!/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('menuitem', { name: /View as Markdown/ }),
    ).toHaveAttribute('href', BUTTON_URL);
  });

  it('copies again from the menu', async () => {
    render(<CopyPageButton page="components/button" />);
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: 'Copy content for AI' }),
      );
    });
    writeText.mockClear();

    await act(async () => {
      fireEvent.click(await screen.findByRole('menuitem', { name: /Copied!/ }));
    });

    expect(writeText).toHaveBeenCalledWith('# Button');
  });

  it('goes back to Copy page after a few seconds', async () => {
    render(<CopyPageButton page="components/button" />);
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: 'Copy content for AI' }),
      );
    });
    await screen.findByRole('menuitem', { name: /Copied!/ });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, RESET_MS + 50));
    });

    expect(
      screen.getByRole('menuitem', {
        name: /^content_copy\s*Copy page$|Copy page$/,
      }),
    ).toBeInTheDocument();
  });

  it('says when copying fails', async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: false, status: 404 } as Response);
    render(<CopyPageButton page="components/button" />);

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: 'Copy content for AI' }),
      );
    });

    expect(writeText).not.toHaveBeenCalled();
    expect(
      await screen.findByRole('menuitem', { name: /Couldn't copy/ }),
    ).toBeInTheDocument();
  });

  it('starts the clipboard write during the click, before the page has loaded (Safari)', async () => {
    const write = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText, write } });
    class FakeClipboardItem {
      constructor(public items: Record<string, Promise<Blob>>) {}
    }
    vi.stubGlobal('ClipboardItem', FakeClipboardItem);
    let respond!: (value: Response) => void;
    vi.mocked(fetch).mockReturnValue(
      new Promise<Response>((resolve) => {
        respond = resolve;
      }),
    );
    render(<CopyPageButton page="components/button" />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Copy content for AI' }),
    );

    expect(write).toHaveBeenCalledTimes(1);
    expect(writeText).not.toHaveBeenCalled();

    await act(async () => {
      respond({ ok: true, text: async () => '# Button' } as Response);
    });
    const [[item]] = write.mock.calls as [[FakeClipboardItem[]]];
    const blob = await item[0].items['text/plain'];
    expect(await blob.text()).toBe('# Button');
    expect(
      await screen.findByRole('menuitem', { name: /Copied!/ }),
    ).toBeInTheDocument();
  });

  it('renders nothing for pages without a markdown version', () => {
    const { container } = render(<CopyPageButton page="contact" />);

    expect(container).toBeEmptyDOMElement();
  });
});
