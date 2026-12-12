import { expect, test } from '@playwright/test';
import { openStory } from './helpers/openStory';

/**
 * Reported by Andrew Rowley: in 6.7.0, an IressInput inside an IressCol is
 * wider than the column in Chromium, unless the input is given width="100%".
 *
 * 6.7.0 gave numeric spans a max-width, so the column no longer grows to fit
 * its content. A native input has an intrinsic width (about 20 characters),
 * and as a flex item its min-width: auto stopped it shrinking below that, so
 * it spilled out of the column.
 *
 * Only the vertical-label column is checked. Horizontal IressField uses a grid
 * whose 1fr column does not shrink below its content, which is tracked
 * separately.
 */
const STORY_URL =
  '/iframe.html?viewMode=story&id=components-field--remove-error-margin';

// Narrow enough that a span="6" column is smaller than an input's intrinsic
// width.
const VIEWPORT_WIDTHS = [320, 400];

// Sub-pixel tolerance for fractional layout and device scale factors.
const TOLERANCE = 0.75;

for (const width of VIEWPORT_WIDTHS) {
  test(`inputs stay inside their IressCol in a ${width}px wide viewport`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 700 });
    await openStory(page, STORY_URL);

    await expect(page.locator('.ids-col input').first()).toBeVisible();

    const metrics = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll<HTMLElement>('.ids-col:first-child'),
      ).flatMap((col) => {
        const colRect = col.getBoundingClientRect();
        const style = getComputedStyle(col);
        const contentRight = colRect.right - parseFloat(style.paddingRight);

        return Array.from(col.querySelectorAll('input')).map((input) => {
          // The bordered wrapper is the input's immediate parent.
          const wrapper = input.parentElement ?? input;
          return {
            placeholder: input.placeholder,
            colRight: contentRight,
            inputRight: input.getBoundingClientRect().right,
            wrapperRight: wrapper.getBoundingClientRect().right,
          };
        });
      }),
    );

    await testInfo.attach('metrics.json', {
      body: JSON.stringify(metrics, null, 2),
      contentType: 'application/json',
    });

    expect(metrics.length, 'story should render inputs in columns').toBe(3);

    for (const m of metrics) {
      expect(m.inputRight, `${m.placeholder} input right edge`).toBeLessThan(
        m.colRight + TOLERANCE,
      );
      expect(
        m.wrapperRight,
        `${m.placeholder} input border right edge`,
      ).toBeLessThan(m.colRight + TOLERANCE);
    }
  });
}
