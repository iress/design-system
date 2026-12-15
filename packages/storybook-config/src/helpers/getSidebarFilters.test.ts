import type { API_FilterFunction } from 'storybook/internal/types';
import { getSidebarFilters } from './getSidebarFilters';

type FilterItem = Parameters<API_FilterFunction>[0];

const createItem = (item: Partial<FilterItem>) =>
  ({
    id: 'components-button--mode',
    name: 'Mode',
    type: 'story',
    tags: [],
    ...item,
  }) as FilterItem;

describe('getSidebarFilters', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returns the shared IDS filters', () => {
    expect(Object.keys(getSidebarFilters())).toEqual([
      'hideDefaultStory',
      'hideByTag',
      'vrt',
      'mcp',
    ]);
  });

  describe('hideDefaultStory', () => {
    it('hides stories named Default', () => {
      const { hideDefaultStory } = getSidebarFilters();

      expect(hideDefaultStory(createItem({ name: 'Default' }))).toBe(false);
      expect(hideDefaultStory(createItem({ name: 'Mode' }))).toBe(true);
    });

    it('shows stories named Default in visual regression tests', () => {
      vi.stubEnv('STORYBOOK_VRT', 'true');
      const { hideDefaultStory } = getSidebarFilters();

      expect(hideDefaultStory(createItem({ name: 'Default' }))).toBe(true);
    });
  });

  describe('hideByTag', () => {
    it('hides items tagged hideInSidebar', () => {
      const { hideByTag } = getSidebarFilters();

      expect(hideByTag(createItem({ tags: ['hideInSidebar'] }))).toBe(false);
      expect(hideByTag(createItem({ tags: ['updated'] }))).toBe(true);
    });
  });

  describe('vrt', () => {
    it('shows everything outside visual regression tests', () => {
      const { vrt } = getSidebarFilters();

      expect(vrt(createItem({ type: 'docs' }))).toBe(true);
    });

    it('shows only stories not tagged vrt:false in visual regression tests', () => {
      vi.stubEnv('STORYBOOK_VRT', 'true');
      const { vrt } = getSidebarFilters();

      expect(vrt(createItem({ type: 'story' }))).toBe(true);
      expect(vrt(createItem({ type: 'story', tags: ['vrt:false'] }))).toBe(
        false,
      );
      expect(vrt(createItem({ type: 'docs' }))).toBe(false);
    });
  });

  describe('mcp', () => {
    it('shows everything outside MCP mode', () => {
      const { mcp } = getSidebarFilters();

      expect(mcp(createItem({ type: 'story' }))).toBe(true);
    });

    it('shows only docs not tagged mcp:false in MCP mode', () => {
      vi.stubEnv('STORYBOOK_MCP', 'true');
      const { mcp } = getSidebarFilters();

      expect(mcp(createItem({ type: 'docs' }))).toBe(true);
      expect(mcp(createItem({ type: 'docs', tags: ['mcp:false'] }))).toBe(
        false,
      );
      expect(mcp(createItem({ type: 'story' }))).toBe(false);
    });
  });
});
