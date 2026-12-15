import React from 'react';
import { ToggleStories } from './ToggleStories';
import { render, screen } from '@testing-library/react';
import { ADDON_ID } from '../constants';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import type { ToggleButton } from 'storybook/internal/components';
import type { API } from 'storybook/manager-api';

// Mocking the Storybook API
const api = {
  setFilter: vi.fn(),
  getRefs: vi.fn().mockReturnValue({}),
} as unknown as API;

// We mock the storybook/internal/components package to avoid rendering the actual components,
// as we are not testing the components themselves (and Storybook components throw errors in tests).
const toggleButtonProps = vi.fn();
vi.mock('storybook/internal/components', async (importOriginal) => ({
  ...(await importOriginal<typeof import('storybook/internal/components')>()),
  ToggleButton: (props: ComponentProps<typeof ToggleButton>) => {
    toggleButtonProps(props);
    return <button onClick={props.onClick}>ToggleButton rendered</button>;
  },
}));

describe('ToggleStories', () => {
  const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
  const removeItemSpy = vi.spyOn(Storage.prototype, 'removeItem');

  afterEach(() => {
    localStorage.clear();
    setItemSpy.mockClear();
    removeItemSpy.mockClear();
    toggleButtonProps.mockClear();
    vi.clearAllMocks();
  });

  it('renders defaults', () => {
    render(<ToggleStories api={api} />);
    expect(toggleButtonProps).toHaveBeenLastCalledWith(
      expect.objectContaining({
        pressed: false,
        ariaLabel: 'Show stories',
      }),
    );
  });

  it('renders active by default if visible in local storage', () => {
    window.localStorage.setItem(ADDON_ID, 'true');
    render(<ToggleStories api={api} />);
    expect(toggleButtonProps).toHaveBeenLastCalledWith(
      expect.objectContaining({
        pressed: true,
        ariaLabel: 'Hide stories',
      }),
    );
  });

  it('toggles the stories on click', async () => {
    render(<ToggleStories api={api} />);

    const toggle = screen.getByRole('button', {
      name: 'ToggleButton rendered',
    });

    // Click to show
    await userEvent.click(toggle);

    expect(setItemSpy).toHaveBeenCalledWith(ADDON_ID, 'true');
    expect(api.setFilter).toHaveBeenCalledWith(ADDON_ID, expect.any(Function));
    expect(toggleButtonProps).toHaveBeenLastCalledWith(
      expect.objectContaining({
        pressed: true,
        ariaLabel: 'Hide stories',
      }),
    );

    // Click again to hide
    await userEvent.click(toggle);

    expect(removeItemSpy).toHaveBeenCalledWith(ADDON_ID);
    expect(api.setFilter).toHaveBeenCalledWith(ADDON_ID, expect.any(Function));
    expect(toggleButtonProps).toHaveBeenLastCalledWith(
      expect.objectContaining({
        pressed: false,
        ariaLabel: 'Show stories',
      }),
    );
  });

  it('does not render if not active', () => {
    render(<ToggleStories active={false} api={api} />);
    expect(toggleButtonProps).not.toHaveBeenCalled();
  });
});
