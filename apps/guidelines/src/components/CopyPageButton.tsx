import { useEffect, useRef, useState } from 'react';
import {
  IressButton,
  IressIcon,
  IressInline,
  IressMenu,
  IressMenuItem,
  IressPopover,
} from '@iress-oss/ids-components';
import aiPages from 'virtual:ai-pages';

type CopyState = 'idle' | 'copying' | 'copied' | 'failed';

const RESET_MS = 2000;

const LABELS: Record<CopyState, string> = {
  idle: 'Copy page',
  copying: 'Copy page',
  copied: 'Copied',
  failed: 'Copy failed',
};

/** URL of the markdown version of a guidelines page, if it has one */
export function getMarkdownUrl(page: string): string | undefined {
  return aiPages.pages.includes(page)
    ? `${aiPages.baseUrl}/${page}.md`
    : undefined;
}

/**
 * Copies the markdown version of a guidelines page (the same file the npm
 * packages ship in `.ai/`) so it can be pasted into an AI tool. The menu
 * also opens the file.
 */
export function CopyPageButton({ page }: { page: string }) {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const url = getMarkdownUrl(page);
  if (!url) return null;

  const finish = (result: CopyState) => {
    setState(result);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), RESET_MS);
  };

  const copy = async () => {
    setState('copying');
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${response.status}`);
      await navigator.clipboard.writeText(await response.text());
      finish('copied');
    } catch {
      finish('failed');
    }
  };

  return (
    <IressInline gap="none" noWrap>
      <IressButton
        mode="tertiary"
        prepend={
          <IressIcon name={state === 'copied' ? 'check' : 'content_copy'} />
        }
        loading={state === 'copying' && 'Copying page'}
        onClick={() => void copy()}
        aria-live="polite"
      >
        {LABELS[state]}
      </IressButton>
      <IressPopover
        align="bottom-end"
        type="menu"
        contentStyle={{ p: 'none' }}
        activator={
          <IressButton mode="tertiary" aria-label="More copy options">
            <IressIcon name="arrow_drop_down" />
          </IressButton>
        }
      >
        <IressMenu role="menu">
          <IressMenuItem
            prepend={<IressIcon name="content_copy" />}
            onClick={() => void copy()}
          >
            Copy page as Markdown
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
    </IressInline>
  );
}
