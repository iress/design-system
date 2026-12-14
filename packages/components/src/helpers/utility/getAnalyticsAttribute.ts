import type { IressAnalytics } from '@/interfaces';

/**
 * The `data-analytics` value for an interaction: `page-action`, or
 * `page-action-target`. Returns `undefined` when `page` or `action` is empty,
 * so no attribute is rendered.
 */
export const getAnalyticsAttribute = (
  analytics?: IressAnalytics,
): string | undefined => {
  const page = analytics?.page.trim();
  const action = analytics?.action.trim();
  if (!page || !action) return undefined;

  const target = analytics?.target?.trim();
  return target ? `${page}-${action}-${target}` : `${page}-${action}`;
};
