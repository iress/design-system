import { applySizeMiddlewareStyles } from './applySizeMiddleware';

describe('applySizeMiddlewareStyles', () => {
  // This tests the fix for the bug where the dropdown was cut off without scroll
  // when placed inside a scrollable container near the bottom of the screen.
  // Previously, maxHeight was only set when availableHeight > POPOVER_USE_MAX_HEIGHT (200),
  // so with limited space (e.g. 100px), no maxHeight was applied and the dropdown
  // overflowed its container.
  it.each([
    { availableHeight: 100, description: 'space is limited (≤200px)' },
    { availableHeight: 50, description: 'space is very limited' },
    {
      availableHeight: 199,
      description: 'it is just below POPOVER_USE_MAX_HEIGHT (200)',
    },
    {
      availableHeight: 300,
      description: 'it is above the old POPOVER_USE_MAX_HEIGHT threshold',
    },
    { availableHeight: 0, description: 'it is 0' },
  ])(
    'sets maxHeight to availableHeight when $description',
    ({ availableHeight }) => {
      const style = {} as CSSStyleDeclaration;

      applySizeMiddlewareStyles(style, 250, availableHeight);

      expect(style.maxHeight).toBe(`${availableHeight}px`);
    },
  );

  it('sets width to match the reference element width', () => {
    const style = {} as CSSStyleDeclaration;

    applySizeMiddlewareStyles(style, 350, 400);

    expect(style.width).toBe('350px');
    expect(style.maxHeight).toBe('400px');
  });
});
