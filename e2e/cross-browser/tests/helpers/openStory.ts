import type { Page } from '@playwright/test';

/** How long the story must keep its size and position to count as settled. */
const SETTLE_MS = 300;

/**
 * Opens a story and waits until its layout has settled.
 *
 * `page.goto` resolves on the page's load event, before Storybook has shown
 * the story, and the first layout can still move afterwards (for example while
 * fonts settle). Clicking during that can press where an element was a moment
 * earlier: in Firefox on Linux, the Select spec's click landed 24px below the
 * trigger and the popover never opened.
 */
export async function openStory(page: Page, url: string) {
  await page.goto(url);
  await page.waitForSelector('body.sb-show-main');
  await page.evaluate(async (settleMs) => {
    await document.fonts.ready;

    const root = document.getElementById('storybook-root');
    if (!root) return;

    await new Promise<void>((resolve) => {
      let last = '';
      let since = performance.now();
      const check = () => {
        const { top, left, width, height } = root.getBoundingClientRect();
        const now = performance.now();
        const current = `${top},${left},${width},${height}`;
        if (current !== last) {
          last = current;
          since = now;
        }
        if (now - since >= settleMs) {
          resolve();
        } else {
          requestAnimationFrame(check);
        }
      };
      requestAnimationFrame(check);
    });
  }, SETTLE_MS);
}
