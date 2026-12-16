import type { API_FilterFunction } from 'storybook/internal/types';

/**
 * The sidebar filters shared by all IDS Storybook instances.
 * Storybook 11 no longer reads `sidebar.filters` from the manager config,
 * so these are registered with `api.setFilters` in `setUpManager`.
 */
export const getSidebarFilters = (): Record<string, API_FilterFunction> => ({
  hideDefaultStory: (item) => {
    if (process.env.STORYBOOK_VRT === 'true') {
      return true;
    }

    return item.name !== 'Default';
  },
  hideByTag: (item) => {
    return !item.tags?.includes('hideInSidebar');
  },
  vrt: (item) => {
    if (process.env.STORYBOOK_VRT !== 'true') {
      return true;
    }

    return item.type === 'story' && !item.tags?.includes('vrt:false');
  },
  mcp: (item) => {
    if (process.env.STORYBOOK_MCP !== 'true') {
      return true;
    }

    return item.type === 'docs' && !item.tags?.includes('mcp:false');
  },
});
