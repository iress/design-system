import { getAnalyticsAttribute } from './getAnalyticsAttribute';

describe('getAnalyticsAttribute', () => {
  it('joins page and action', () => {
    expect(
      getAnalyticsAttribute({ page: 'summary', action: 'save-draft' }),
    ).toBe('summary-save-draft');
  });

  it('adds the target, trimming each part', () => {
    expect(
      getAnalyticsAttribute({
        page: ' actions ',
        action: 'approve ',
        target: ' item',
      }),
    ).toBe('actions-approve-item');
  });

  it.each([
    ['no analytics', undefined],
    ['an empty page', { page: ' ', action: 'save' }],
    ['an empty action', { page: 'summary', action: '' }],
  ])('returns undefined for %s', (_, analytics) => {
    expect(getAnalyticsAttribute(analytics)).toBeUndefined();
  });

  it('leaves out an empty target', () => {
    expect(
      getAnalyticsAttribute({ page: 'summary', action: 'save', target: ' ' }),
    ).toBe('summary-save');
  });
});
