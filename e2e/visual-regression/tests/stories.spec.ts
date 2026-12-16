import { expect, test, type Page } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import settings from '../vrt.config.mjs';

const FREEZE_CSS = `*, *::before, *::after {
  animation: none !important; transition: none !important; caret-color: transparent !important;
}`;

interface ChromaticParameters {
  delay?: number;
  disableSnapshot?: boolean;
}

const storyIds = (dir: string | undefined) => {
  if (!dir) return undefined;
  const index = JSON.parse(
    readFileSync(join(resolve(dir), 'index.json'), 'utf8'),
  ) as { entries: Record<string, { id: string; type: string }> };
  return Object.values(index.entries)
    .filter((entry) => entry.type === 'story')
    .map((entry) => entry.id);
};

const stories =
  storyIds(
    process.env.STORYBOOK_DIR ?? '../../packages/components/storybook-static',
  ) ?? [];
const baseStories = new Set(storyIds(process.env.BASE_STORYBOOK_DIR) ?? []);
const isBaseline = process.env.VRT_MODE === 'baseline';
const only = process.env.VRT_ONLY;

/**
 * Opens a story and waits until it has rendered and its layout has settled,
 * like ../cross-browser/tests/helpers/openStory.ts. Returns whether it failed
 * to render, and its Chromatic parameters.
 */
async function openStory(page: Page, id: string, origin = '') {
  await page.goto(
    `${origin}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story`,
  );
  // `attached`, not visible: a fullscreen story with only fixed-position
  // content leaves the body 0px high.
  await page.waitForSelector('body.sb-show-main, body.sb-show-errordisplay', {
    state: 'attached',
  });
  await page.addStyleTag({ content: FREEZE_CSS });

  const info = await page.evaluate(
    async ({ storyId, settleMs }) => {
      const failed = document.body.classList.contains('sb-show-errordisplay');
      let chromatic: ChromaticParameters = {};
      try {
        const preview = (
          window as unknown as {
            __STORYBOOK_PREVIEW__: {
              storyStoreValue: {
                loadStory: (args: { storyId: string }) => Promise<{
                  parameters?: { chromatic?: ChromaticParameters };
                }>;
              };
            };
          }
        ).__STORYBOOK_PREVIEW__;
        const story = await preview.storyStoreValue.loadStory({ storyId });
        chromatic = story.parameters?.chromatic ?? {};
      } catch {
        // If Storybook doesn't expose the store, snapshot every story.
      }

      await document.fonts.ready;
      const root = document.getElementById('storybook-root');
      if (root) {
        await new Promise<void>((done) => {
          let last = '';
          let since = performance.now();
          const check = () => {
            const { top, left, width, height } = root.getBoundingClientRect();
            const current = `${top},${left},${width},${height}`;
            if (current !== last) {
              last = current;
              since = performance.now();
            }
            if (performance.now() - since >= settleMs) done();
            else requestAnimationFrame(check);
          };
          requestAnimationFrame(check);
        });
      }
      // Fonts used only by what rendered, eg. the icon font, load after the
      // first wait. Without this, a screenshot can be taken without icons.
      await document.fonts.ready;
      return { failed, chromatic };
    },
    { storyId: id, settleMs: settings.settleMs },
  );

  // Images and late requests, eg. a Card's media, don't always move the
  // layout, so wait for them too. Then wait for any fonts they needed.
  await page
    .waitForLoadState('networkidle', {
      timeout: settings.networkIdleTimeoutMs,
    })
    .catch(() => {});
  await page.evaluate(async () => {
    await Promise.all(
      [...document.images].map((img) =>
        img.complete
          ? img.decode().catch(() => {})
          : new Promise((done) => {
              img.addEventListener('load', done, { once: true });
              img.addEventListener('error', done, { once: true });
            }),
      ),
    );
    await document.fonts.ready;
  });
  await page.waitForTimeout(settings.paintMs + (info.chromatic.delay ?? 0));
  return info;
}

/**
 * Whether the story paints nothing visible: no text, images, form controls,
 * backgrounds, borders or shadows. Runs in the browser. Includes shadow roots
 * and portals, and ignores what's hidden, transparent or 1x1 (eg. content that
 * is only for screen readers).
 */
function paintsNothing() {
  const ignored =
    '#storybook-docs, .sb-errordisplay, .sb-nopreview, .sb-preparing-story, .sb-preparing-docs, script, style, noscript';
  const transparent = (colour: string) =>
    !colour || colour === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(colour);
  const elements: Element[] = [];
  const walk = (root: ParentNode) => {
    for (const el of root.querySelectorAll('*')) {
      elements.push(el);
      if (el.shadowRoot) walk(el.shadowRoot);
    }
  };
  walk(document.body);

  return !elements.some((el) => {
    if (el.closest(ignored)) return false;
    const rect = el.getBoundingClientRect();
    // By area, so a 1px line counts but a 1x1 screen-reader-only element doesn't.
    if (rect.width < 1 || rect.height < 1 || rect.width * rect.height <= 4) {
      return false;
    }
    // Includes ancestors' opacity and visibility.
    if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
      return false;
    }
    const style = getComputedStyle(el);
    const hasText = [...el.childNodes].some(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
    );
    const replaced =
      /^(img|svg|canvas|video|input|textarea|select|hr|iframe|picture)$/i.test(
        el.tagName,
      );
    const painted =
      !transparent(style.backgroundColor) ||
      style.backgroundImage !== 'none' ||
      style.boxShadow !== 'none' ||
      (['Top', 'Right', 'Bottom', 'Left'] as const).some(
        (side) =>
          parseFloat(style[`border${side}Width`]) > 0 &&
          style[`border${side}Style`] !== 'none' &&
          !transparent(style[`border${side}Color`]),
      );
    return hasText || replaced || painted;
  });
}

/**
 * Whether the base build still matches its own baseline. If not, the story
 * doesn't render the same twice, so a difference from the head isn't a change.
 */
async function baseIsStable(page: Page, id: string, name: string) {
  const baseUrl = process.env.VRT_BASE_URL;
  if (!baseUrl) return true;
  const basePage = await page.context().newPage();
  try {
    await openStory(basePage, id, baseUrl);
    await expect(basePage).toHaveScreenshot(name, { fullPage: true });
    return true;
  } catch {
    return false;
  } finally {
    await basePage.close();
  }
}

for (const id of stories.filter((story) => !only || story.includes(only))) {
  test(id, async ({ page }, testInfo) => {
    test.skip(
      settings.skipStories.includes(id),
      'In skipStories in vrt.config.mjs',
    );
    const { failed, chromatic } = await openStory(page, id);

    test.skip(!!chromatic.disableSnapshot, 'chromatic.disableSnapshot');
    expect(failed, 'The story failed to render').toBe(false);

    // A story that paints nothing usually failed to render, eg. a broken build.
    // It's still compared; this only reports it.
    if (
      !isBaseline &&
      !settings.knownBlankStories.includes(id) &&
      (await page.evaluate(paintsNothing))
    ) {
      testInfo.annotations.push({ type: 'vrt-blank', description: id });
    }

    const name = `${id}.png`;
    if (!isBaseline && !existsSync(testInfo.snapshotPath(name))) {
      // No baseline: the story is new, or its base screenshot never settled.
      const isNew = !baseStories.has(id);
      testInfo.annotations.push({
        type: 'vrt',
        description: isNew ? 'new' : 'unstable',
      });
      await testInfo.attach('screenshot', {
        body: await page.screenshot({ fullPage: true, animations: 'disabled' }),
        contentType: 'image/png',
      });
      test.skip(
        true,
        isNew
          ? 'New story, so there is nothing to compare with'
          : "The base screenshot never settled, so it isn't compared",
      );
    }

    try {
      await expect(page).toHaveScreenshot(name, { fullPage: true });
    } catch (error) {
      if (await baseIsStable(page, id, name)) throw error;
      testInfo.annotations.push({ type: 'vrt', description: 'unstable' });
      test.skip(
        true,
        "The base doesn't match its own screenshot, so it isn't compared",
      );
    }
  });
}
