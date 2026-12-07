import type { MouseEvent } from 'react';

/**
 * Whether a click on a link opens it somewhere other than this tab: a new
 * tab or window (Cmd/Ctrl/Shift-click, middle-click) or a download
 * (Alt-click). The browser and the router's Link handle these, so click
 * handlers shouldn't change the current page.
 */
export function opensElsewhere(
  e: Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>,
) {
  return e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
}
