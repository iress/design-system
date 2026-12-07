import { useEffect, useRef, useState } from 'react';
import {
  IressButton,
  IressIcon,
  IressMenu,
  IressMenuItem,
  IressPopover,
} from '@iress-oss/ids-components';
import aiPages from 'virtual:ai-pages';

/** How long "Copied!" shows before the item goes back to "Copy page" */
export const RESET_MS = 2000;

type CopyState = 'idle' | 'copying' | 'copied' | 'failed';

const COPY_LABELS: Record<CopyState, string> = {
  idle: 'Copy page',
  copying: 'Copy page',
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
 * Writes text that is still being fetched to the clipboard.
 *
 * Safari only allows clipboard writes during the click that asked for them,
 * and the click is over once a fetch resolves, so `writeText` after `await
 * fetch` fails there. Handing `ClipboardItem` a promise starts the write
 * during the click and lets the text arrive later. Browsers without
 * `ClipboardItem` fall back to `writeText`.
 */
export async function writeToClipboard(text: Promise<string>) {
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard.write) {
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/plain': text.then(
          (value) => new Blob([value], { type: 'text/plain' }),
        ),
      }),
    ]);
    return;
  }
  await navigator.clipboard.writeText(await text);
}

/**
 * Copies the markdown version of a guidelines page (the same file the npm
 * packages ship in `.ai/`) so it can be pasted into an AI tool. Opening the
 * menu copies the page, and its first item changes to "Copied!". People can
 * copy again from that item, or open the file.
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
    clearTimeout(timer.current);
    setState('copying');
    try {
      const text = fetch(url).then(async (response) => {
        if (!response.ok) throw new Error(`${response.status}`);
        return response.text();
      });
      await writeToClipboard(text);
      finish('copied');
    } catch {
      finish('failed');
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
          Copy content for AI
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
