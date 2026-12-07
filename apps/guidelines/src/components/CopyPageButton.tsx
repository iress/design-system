import { useState } from 'react';
import {
  IressButton,
  IressIcon,
  IressMenu,
  IressMenuItem,
  IressPopover,
} from '@iress-oss/ids-components';
import aiPages from 'virtual:ai-pages';

type CopyState = 'idle' | 'copying' | 'copied' | 'failed';

const COPY_LABELS: Record<CopyState, string> = {
  idle: 'Copy page to clipboard',
  copying: 'Copy page to clipboard',
  copied: 'Copied!',
  failed: "Couldn't copy, try again",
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
 * menu copies the page, and its first item changes to "Copied!". People can
 * copy again from that item, or open the file.
 */
export function CopyPageButton({ page }: { page: string }) {
  const [state, setState] = useState<CopyState>('idle');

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
        <IressButton mode="quaternary" icon="content_copy">
          Copy page
        </IressButton>
      }
    >
      <IressMenu role="menu">
        <IressMenuItem
          prepend={
            <IressIcon name={state === 'copied' ? 'check' : 'content_copy'} />
          }
          onClick={() => void copy()}
          aria-live="polite"
        >
          {COPY_LABELS[state]}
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
