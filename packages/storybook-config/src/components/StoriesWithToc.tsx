import { Description, Story } from '@storybook/addon-docs/blocks';
import { useEffect, useRef } from 'react';
import { ComponentCanvas } from './ComponentCanvas';
import {
  IressCol,
  IressMenu,
  IressMenuHeading,
  IressMenuItem,
  IressPanel,
  IressRow,
  IressStyled,
} from '@iress-oss/ids-components';
import type { BroadcastHashEvent, RequestHashEvent } from '../types';
import { cssVars } from '@iress-oss/ids-tokens';

export interface StoryItem {
  id: string;
  name: string;
  moduleExport: unknown;
}

export const setParentHash = (hash: string) => {
  try {
    window.parent.location.hash = hash;
  } catch {
    // Cross-origin: use postMessage to communicate hash changes to the parent
    // eslint-disable-next-line sonarjs/post-message
    window.parent.postMessage(
      { type: 'UPDATE_HASH', hash } satisfies BroadcastHashEvent,
      '*',
    );
  }
};

export const scrollToStory = (storyId: string) => {
  document.getElementById(storyId)?.scrollIntoView({ behavior: 'smooth' });
};

const SCROLL_RETRY_DELAY = 200;
const SCROLL_MAX_ATTEMPTS = 15;

/**
 * Scrolls to a story once it is in the document, retrying for up to 3 seconds.
 * Used for deep links, where the story renders only after its tab is selected.
 */
export const scrollToStoryWhenReady = (storyId: string, attempt = 1) => {
  setTimeout(() => {
    if (document.getElementById(storyId)) scrollToStory(storyId);
    else if (attempt < SCROLL_MAX_ATTEMPTS)
      scrollToStoryWhenReady(storyId, attempt + 1);
  }, SCROLL_RETRY_DELAY);
};

/**
 * Hook that listens for hash changes via postMessage and scrolls to the target story.
 * @param onNavigate Optional callback receiving the full hash string (e.g. "examples_story-id")
 */
export function useHashNavigation(onNavigate?: (hash: string) => void) {
  // Keep the latest callback without re-running the effect on every render
  const onNavigateRef = useRef(onNavigate);
  onNavigateRef.current = onNavigate;

  useEffect(() => {
    const navigate = (hash: string) => {
      onNavigateRef.current?.(hash);
      const storyId = hash.includes('_')
        ? hash.split('_').slice(1).join('_')
        : hash;
      // The target story may not exist until the tab switch has rendered
      scrollToStoryWhenReady(storyId);
    };

    const handleHashMessage = (event: MessageEvent<BroadcastHashEvent>) => {
      // The parent may be on another origin (a composed Storybook), so trust
      // the sending window rather than a fixed origin
      if (event.source !== window.parent) return;
      if (event.data?.type !== 'UPDATE_HASH' || !event.data.hash) return;
      // The parent broadcasts location.hash, which includes the leading "#"
      const hash = event.data.hash.replace(/^#/, '');
      if (hash) navigate(hash);
    };

    // eslint-disable-next-line sonarjs/post-message -- the embedding page can be on any origin; this only reads a hash from window.parent
    window.addEventListener('message', handleHashMessage);

    try {
      const initialHash = window.parent.location.hash.substring(1);
      if (initialHash) navigate(initialHash);
    } catch {
      // Cross-origin (e.g. a composed Storybook): the parent's hash cannot be
      // read directly, so ask the parent for it. This restores the selected
      // tab when the docs re-render after a hash change.
      // eslint-disable-next-line sonarjs/post-message
      window.parent.postMessage(
        { type: 'REQUEST_HASH' } satisfies RequestHashEvent,
        '*',
      );
    }

    return () => window.removeEventListener('message', handleHashMessage);
  }, []);
}

/**
 * Sticky table of contents sidebar for a list of stories.
 */
export const StoryToc = ({
  stories,
  hashPrefix,
}: {
  stories: StoryItem[];
  hashPrefix?: string;
}) => (
  <nav style={{ position: 'sticky', top: cssVars.spacing[3] }}>
    <IressPanel px="none" py="sm">
      <IressMenuHeading element="h2">Jump to</IressMenuHeading>
      <IressMenu variant="side" width="12/12">
        {stories.map((story) => (
          <IressMenuItem
            key={story.id}
            href={`#${story.id}`}
            onClick={(e: React.MouseEvent) => {
              e.preventDefault();
              scrollToStory(story.id);
              setParentHash(
                hashPrefix ? `${hashPrefix}_${story.id}` : story.id,
              );
            }}
          >
            {story.name}
          </IressMenuItem>
        ))}
      </IressMenu>
    </IressPanel>
  </nav>
);

/**
 * Two-column layout: stories on the left, sticky TOC on the right.
 */
export const StoriesWithToc = ({
  stories,
  hashPrefix,
  storyOnly = false,
}: {
  stories: StoryItem[];
  hashPrefix?: string;
  storyOnly?: boolean;
}) => (
  <IressRow gutter="lg">
    <IressCol span={{ xs: 12, md: 8, lg: 9, xl: 10 }} maxWidth="10/12">
      {stories.map((story) => (
        <div key={story.id}>
          <h3 id={story.id}>{story.name}</h3>
          <Description of={story.moduleExport as never} />
          {!storyOnly && (
            <ComponentCanvas of={story.moduleExport as never} refresh />
          )}
          {storyOnly && (
            <IressStyled mb="spacing.6">
              <Story of={story.moduleExport as never} />
            </IressStyled>
          )}
        </div>
      ))}
    </IressCol>
    {stories.length > 1 && (
      <IressCol span={{ xs: 12, md: 4, lg: 3, xl: 2 }} pt="md">
        <StoryToc stories={stories} hashPrefix={hashPrefix} />
      </IressCol>
    )}
  </IressRow>
);
