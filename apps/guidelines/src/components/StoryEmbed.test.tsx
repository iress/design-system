import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StoryEmbed } from './StoryEmbed';

const STORYBOOK_ORIGIN = 'http://localhost:6006';
const DOCS_PANEL = 'storybook/docs/panel';

let observerCallbacks: IntersectionObserverCallback[] = [];

class MockIntersectionObserver {
  constructor(callback: IntersectionObserverCallback) {
    observerCallbacks.push(callback);
  }
  observe = vi.fn();
  disconnect = vi.fn();
}

/** Scrolls every rendered embed into view. */
const scrollIntoView = () => {
  act(() => {
    observerCallbacks.forEach((callback) =>
      callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      ),
    );
  });
};

/** Renders an embed in view and spies on messages sent to the story. */
const renderInView = (
  props: Partial<Parameters<typeof StoryEmbed>[0]> = {},
) => {
  render(<StoryEmbed id="components-button--default" {...props} />);
  scrollIntoView();
  const iframe = screen.getByTitle<HTMLIFrameElement>(
    'Story: components-button--default',
  );
  const postMessage = vi
    .spyOn(iframe.contentWindow!, 'postMessage')
    .mockImplementation(() => undefined);
  const user = userEvent.setup();
  return { iframe, postMessage, user };
};

/** Sends a message to the page as if it came from `source` at `origin`. */
const receiveMessage = (
  source: Window | null,
  data: unknown,
  origin = STORYBOOK_ORIGIN,
) => {
  act(() => {
    window.dispatchEvent(new MessageEvent('message', { data, source, origin }));
  });
};

beforeEach(() => {
  observerCallbacks = [];
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('StoryEmbed', () => {
  it('waits until it is near the viewport before loading the story', () => {
    render(<StoryEmbed id="components-button--default" />);

    expect(screen.getByText('Loading example...')).toBeInTheDocument();
    expect(screen.queryByTitle(/^Story:/)).not.toBeInTheDocument();

    scrollIntoView();

    expect(
      screen.getByTitle('Story: components-button--default'),
    ).toHaveAttribute(
      'src',
      `${STORYBOOK_ORIGIN}/?path=/story/components-button--default&shortcuts=false&singleStory=true&embedded=true&full=1&panel=0`,
    );
  });

  it('links to the story docs in the main Storybook', () => {
    render(<StoryEmbed id="components-button--default" />);

    expect(
      screen.getByRole('link', { name: /Open in Storybook/ }),
    ).toHaveAttribute(
      'href',
      'https://main--691abcc79dfa560a36d0a74f.chromatic.com/?path=/docs/components_components-button--default',
    );
  });

  it('embeds only the story canvas without controls', () => {
    render(<StoryEmbed id="components-button--default" controls={false} />);
    scrollIntoView();

    expect(
      screen.getByTitle('Story: components-button--default'),
    ).toHaveAttribute(
      'src',
      `${STORYBOOK_ORIGIN}/iframe.html?id=components-button--default&viewMode=story&singleStory=true`,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  // Fake timers only where the test needs them: Testing Library cannot
  // advance Vitest's fake timers, so userEvent would wait on them forever.
  it('sets up the story and hides the loading message once it loads', () => {
    vi.useFakeTimers();
    const { iframe, postMessage } = renderInView({ panel: DOCS_PANEL });

    fireEvent.load(iframe);
    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'EMBED_STORYBOOK',
        panel: DOCS_PANEL,
        showPanel: true,
        allowedPanels: [DOCS_PANEL, 'storybook/a11y/panel'],
      }),
      STORYBOOK_ORIGIN,
    );
    expect(screen.getByText('Loading example...')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.queryByText('Loading example...')).not.toBeInTheDocument();
  });

  it('shows and hides the code panel', async () => {
    const { iframe, postMessage, user } = renderInView();

    await user.click(screen.getByRole('button', { name: 'Show code' }));
    expect(postMessage).toHaveBeenLastCalledWith(
      expect.objectContaining({ panel: DOCS_PANEL, showPanel: true }),
      STORYBOOK_ORIGIN,
    );

    receiveMessage(iframe.contentWindow, { type: 'RELAY_PANEL', flag: true });
    await user.click(screen.getByRole('button', { name: 'Hide code' }));
    expect(postMessage).toHaveBeenLastCalledWith(
      expect.objectContaining({ panel: DOCS_PANEL, showPanel: false }),
      STORYBOOK_ORIGIN,
    );

    receiveMessage(iframe.contentWindow, { type: 'RELAY_PANEL', flag: false });
    expect(
      screen.getByRole('button', { name: 'Show code' }),
    ).toBeInTheDocument();
  });

  it('waits for the panel to reach the requested state', async () => {
    const { iframe, user } = renderInView();

    await user.click(screen.getByRole('button', { name: 'Show code' }));
    // Storybook reports the panel closed while it is still opening
    receiveMessage(iframe.contentWindow, { type: 'RELAY_PANEL', flag: false });
    expect(
      screen.getByRole('button', { name: 'Show code' }),
    ).toBeInTheDocument();

    receiveMessage(iframe.contentWindow, { type: 'RELAY_PANEL', flag: true });
    expect(
      screen.getByRole('button', { name: 'Hide code' }),
    ).toBeInTheDocument();
  });

  it('shows the code button again when Storybook closes the panel itself', async () => {
    const { iframe, user } = renderInView();

    await user.click(screen.getByRole('button', { name: 'Show code' }));
    receiveMessage(iframe.contentWindow, { type: 'RELAY_PANEL', flag: true });
    receiveMessage(iframe.contentWindow, { type: 'RELAY_PANEL', flag: false });

    expect(
      screen.getByRole('button', { name: 'Show code' }),
    ).toBeInTheDocument();
  });

  it('opens the accessibility panel', async () => {
    const { postMessage, user } = renderInView();

    await user.click(screen.getByRole('button', { name: 'Accessibility' }));

    expect(postMessage).toHaveBeenLastCalledWith(
      expect.objectContaining({
        panel: 'storybook/a11y/panel',
        showPanel: true,
      }),
      STORYBOOK_ORIGIN,
    );
  });

  it('asks for the story size again after the panel changes', () => {
    vi.useFakeTimers();
    const { iframe, postMessage } = renderInView();

    receiveMessage(iframe.contentWindow, { type: 'RELAY_PANEL', flag: true });
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(postMessage).toHaveBeenLastCalledWith(
      { type: 'REQUEST_SIZE' },
      STORYBOOK_ORIGIN,
    );
  });

  it('opens the story in CodeSandbox', async () => {
    const { postMessage, user } = renderInView();

    await user.click(
      screen.getByRole('button', { name: 'Open in CodeSandbox' }),
    );

    expect(postMessage).toHaveBeenLastCalledWith(
      { type: 'OPEN_SANDBOX' },
      STORYBOOK_ORIGIN,
    );
  });

  it('resizes to fit the story', () => {
    const { iframe } = renderInView();

    receiveMessage(iframe.contentWindow, { type: 'RELAY_SIZE', height: 240 });

    expect(iframe.style.height).toBe('250px');
  });

  it('keeps its height when autoHeight is off', () => {
    const { iframe } = renderInView({ autoHeight: false, height: 300 });

    receiveMessage(iframe.contentWindow, { type: 'RELAY_SIZE', height: 240 });

    expect(iframe.style.height).toBe('300px');
  });

  it('ignores messages from other windows', () => {
    const { iframe } = renderInView();

    receiveMessage(window, { type: 'RELAY_SIZE', height: 240 });

    expect(iframe.style.height).toBe('110px');
  });

  it('ignores messages from other origins', () => {
    const { iframe } = renderInView();

    receiveMessage(
      iframe.contentWindow,
      { type: 'RELAY_SIZE', height: 240 },
      'https://example.com',
    );

    expect(iframe.style.height).toBe('110px');
  });
});
