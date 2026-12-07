import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SITE_TITLE, formatPageTitle, textOf, usePageTitle } from './pageTitle';

describe('formatPageTitle', () => {
  it('puts the page name before the site name', () => {
    expect(formatPageTitle('Button')).toBe('Button | IDS Guidelines');
  });

  it('is the site name when there is no page name', () => {
    expect(formatPageTitle()).toBe(SITE_TITLE);
    expect(formatPageTitle('  ')).toBe(SITE_TITLE);
  });
});

describe('textOf', () => {
  it('joins the text of nested elements', () => {
    expect(
      textOf(
        <h1>
          Using <code>IressButton</code> {2}
        </h1>,
      ),
    ).toBe('Using IressButton 2');
  });

  it('ignores empty content', () => {
    expect(textOf(null)).toBe('');
    expect(textOf(false)).toBe('');
  });
});

describe('usePageTitle', () => {
  it('updates the tab title when the page changes', () => {
    const { rerender } = renderHook<void, { title?: string }>(
      ({ title }) => usePageTitle(title),
      { initialProps: { title: 'Alert' } },
    );
    expect(document.title).toBe('Alert | IDS Guidelines');

    rerender({ title: 'Button' });
    expect(document.title).toBe('Button | IDS Guidelines');

    rerender({ title: undefined });
    expect(document.title).toBe(SITE_TITLE);
  });
});
