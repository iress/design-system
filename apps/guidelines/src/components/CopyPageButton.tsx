import { useState } from 'react';
import {
  IressButton,
  IressIcon,
  IressMenu,
  IressMenuItem,
  IressPopover,
  IressText,
} from '@iress-oss/ids-components';
import aiPages from 'virtual:ai-pages';

type CopyState = 'copying' | 'copied' | 'failed';

const STATUS: Record<CopyState, string> = {
  copying: 'Copying page…',
  copied: 'Page copied as Markdown',
  failed: "Couldn't copy the page",
};

/** URL of the markdown version of a guidelines page, if it has one */
export function getMarkdownUrl(page: string): string | undefined {
  return aiPages.pages.includes(page)
    ? `${aiPages.baseUrl}/${page}.md`
    : undefined;
}

/**
 * Copies the markdown version of a guidelines page (the same file the npm
 * packages ship in `.ai/`) so it can be pasted into an AI tool. Opening the
 * popover copies the page; the popover shows whether it worked, and lets
 * people copy again or open the file.
 */
export function CopyPageButton({ page }: { page: string }) {
  const [state, setState] = useState<CopyState>('copying');

  const url = getMarkdownUrl(page);
  if (!url) return null;

  const copy = async () => {
    setState('copying');
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${response.status}`);
      await navigator.clipboard.writeText(await response.text());
      setState('copied');
    } catch {
      setState('failed');
    }
  };

  return (
    <IressPopover
      align="bottom-end"
      type="menu"
      contentStyle={{ p: 'none' }}
      onActivated={() => void copy()}
      activator={
        <IressButton mode="quaternary" aria-label="Copy page">
          <IressIcon name="content_copy" />
        </IressButton>
      }
    >
      <IressText
        element="p"
        role="status"
        px="md"
        pt="sm"
        color={
          state === 'failed' ? 'colour.system.danger.text' : 'colour.neutral.70'
        }
      >
        {STATUS[state]}
      </IressText>
      <IressMenu role="menu">
        <IressMenuItem
          prepend={<IressIcon name="content_copy" />}
          onClick={() => void copy()}
        >
          Copy page to clipboard
        </IressMenuItem>
        <IressMenuItem
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          prepend={<IressIcon name="description" />}
        >
          View as Markdown
        </IressMenuItem>
      </IressMenu>
    </IressPopover>
  );
}
