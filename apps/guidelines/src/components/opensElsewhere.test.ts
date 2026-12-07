import { describe, expect, it } from 'vitest';
import { opensElsewhere } from './opensElsewhere';

const click = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
};

describe('opensElsewhere', () => {
  it('is false for a plain left click', () => {
    expect(opensElsewhere(click)).toBe(false);
  });

  it.each([
    ['Cmd-click', { metaKey: true }],
    ['Ctrl-click', { ctrlKey: true }],
    ['Shift-click', { shiftKey: true }],
    ['Alt-click', { altKey: true }],
    ['middle-click', { button: 1 }],
  ])('is true for a %s', (_name, change) => {
    expect(opensElsewhere({ ...click, ...change })).toBe(true);
  });
});
