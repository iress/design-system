import { act, fireEvent, render, screen } from '@testing-library/react';
import { CopyPageButton, getMarkdownUrl } from './CopyPageButton';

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
  it('copies the page markdown to the clipboard', async () => {
    render(<CopyPageButton page="components/button" />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Copy page/ }));
    });

    expect(fetch).toHaveBeenCalledWith(BUTTON_URL);
    expect(writeText).toHaveBeenCalledWith('# Button');
    expect(screen.getByRole('button', { name: /Copied/ })).toBeInTheDocument();
  });

  it('says when copying fails', async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: false, status: 404 } as Response);
    render(<CopyPageButton page="components/button" />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Copy page/ }));
    });

    expect(writeText).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: /Copy failed/ }),
    ).toBeInTheDocument();
  });

  it('renders nothing for pages without a markdown version', () => {
    const { container } = render(<CopyPageButton page="contact" />);

    expect(container).toBeEmptyDOMElement();
  });
});
