import { expect, test } from '@playwright/test';
import { openStory } from './helpers/openStory';

/**
 * Reported in #1162: a long IressAlert heading did not wrap. The heading had
 * white-space: nowrap and its flex wrapper had min-width: auto, so the wrapper
 * grew wider than the alert and the heading and actions overflowed its right
 * edge.
 *
 * jsdom does no layout, so this has to run in a real browser at a narrow
 * (mobile) width.
 */
const STORY_URL =
  '/iframe.html?viewMode=story&id=components-alert--long-heading';

const VIEWPORT_WIDTHS = [320, 375];

// Sub-pixel tolerance for fractional layout and device scale factors.
const TOLERANCE = 0.75;

for (const width of VIEWPORT_WIDTHS) {
  test(`alert heading wraps inside the alert in a ${width}px wide viewport`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 700 });
    await openStory(page, STORY_URL);

    // Storybook adds its own role="alert" live region, so target the component.
    const alert = page.locator('.ids-alert');
    await expect(alert).toBeVisible();

    const metrics = await alert.evaluate((el) => {
      const alertRect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      const contentRight = alertRect.right - parseFloat(style.paddingRight);

      const heading = el.querySelector('h2') as HTMLElement;
      const headingRect = heading.getBoundingClientRect();
      const lineHeight = parseFloat(getComputedStyle(heading).lineHeight);

      const button = el.querySelector('button') as HTMLElement;

      return {
        contentRight,
        headingRight: headingRect.right,
        headingHeight: headingRect.height,
        lineHeight,
        buttonRight: button.getBoundingClientRect().right,
        whiteSpace: getComputedStyle(heading).whiteSpace,
      };
    });

    await testInfo.attach('metrics.json', {
      body: JSON.stringify(metrics, null, 2),
      contentType: 'application/json',
    });

    expect(metrics.whiteSpace, 'heading can wrap').not.toBe('nowrap');
    expect(
      metrics.headingHeight,
      'heading wraps onto more than one line',
    ).toBeGreaterThan(metrics.lineHeight * 1.5);
    expect(metrics.headingRight, 'heading right edge').toBeLessThan(
      metrics.contentRight + TOLERANCE,
    );
    expect(metrics.buttonRight, 'action button right edge').toBeLessThan(
      metrics.contentRight + TOLERANCE,
    );
  });
}

/**
 * Wrapping the heading must not change how actions are laid out when the alert
 * is not multiLine: the buttons stay side by side with their labels on one
 * line, and on larger screens the heading, content and actions share a row.
 */
const ACTIONS_STORY_URL =
  '/iframe.html?viewMode=story&id=components-alert--actions';

for (const { width, sharesRow } of [
  { width: 1100, sharesRow: true },
  { width: 375, sharesRow: false },
]) {
  test(`alert actions stay on one line in a ${width}px wide viewport`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 700 });
    await openStory(page, ACTIONS_STORY_URL);

    const alert = page.locator('.ids-alert').first();
    await expect(alert).toBeVisible();

    const metrics = await alert.evaluate((el) => {
      const top = (node: Element) => node.getBoundingClientRect().top;
      const lines = (node: Element) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getClientRects().length;
      };

      const heading = el.querySelector('h2') as HTMLElement;
      const buttons = Array.from(el.querySelectorAll('button')).filter(
        (button) => button.textContent?.trim() === 'Action',
      );

      return {
        headingLines: lines(heading),
        headingTop: top(heading),
        buttonTops: buttons.map(top),
        buttonLines: buttons.map(lines),
        buttonRights: buttons.map((b) => b.getBoundingClientRect().right),
        contentRight:
          el.getBoundingClientRect().right -
          parseFloat(getComputedStyle(el).paddingRight),
      };
    });

    await testInfo.attach('metrics.json', {
      body: JSON.stringify(metrics, null, 2),
      contentType: 'application/json',
    });

    expect(metrics.buttonTops.length, 'story renders two actions').toBe(2);
    expect(metrics.buttonTops[1], 'actions sit side by side').toBeCloseTo(
      metrics.buttonTops[0],
      0,
    );
    expect(metrics.buttonLines, 'action labels stay on one line').toEqual([
      1, 1,
    ]);
    for (const right of metrics.buttonRights) {
      expect(right, 'action right edge').toBeLessThan(
        metrics.contentRight + TOLERANCE,
      );
    }

    if (sharesRow) {
      expect(metrics.headingLines, 'heading stays on one line').toBe(1);
      expect(
        Math.abs(metrics.buttonTops[0] - metrics.headingTop),
        'heading and actions share a row',
      ).toBeLessThan(10);
    }
  });
}

/**
 * A heading too long for even a desktop-width alert must wrap instead of
 * pushing the content and actions out of the alert, and the actions must stay
 * on one line.
 */
const VERY_LONG_HEADING =
  'Unable to load your verification methods because the service did not respond in time, please check your connection, refresh the page and try again later or contact your Financial Adviser for help';

for (const width of [800, 1100]) {
  test(`a very long alert heading wraps and keeps actions on one line in a ${width}px wide viewport`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 700 });
    await openStory(page, ACTIONS_STORY_URL);

    const alert = page.locator('.ids-alert').first();
    await expect(alert).toBeVisible();
    await alert
      .locator('h2')
      .evaluate((h, text) => (h.textContent = text), VERY_LONG_HEADING);

    const metrics = await alert.evaluate((el) => {
      // Elements inside the alert whose box extends past its left or right edge
      const outsideAlert = (root: Element) => {
        const box = root.getBoundingClientRect();
        return Array.from(root.querySelectorAll('*'))
          .filter((node) => {
            const rect = node.getBoundingClientRect();
            return rect.right > box.right + 0.75 || rect.left < box.left - 0.75;
          })
          .map(
            (node) =>
              `${node.tagName.toLowerCase()}.${node.classList[0] ?? ''}`,
          );
      };
      const heading = el.querySelector('h2') as HTMLElement;
      const buttons = Array.from(el.querySelectorAll('button')).filter(
        (button) => button.textContent?.trim() === 'Action',
      );
      const lines = (node: Element) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getClientRects().length;
      };

      return {
        // Checked against the alert rather than the page, so unrelated page
        // content (which differs by OS and font) can't affect the result.
        elementsOutsideAlert: outsideAlert(el),
        contentRight:
          el.getBoundingClientRect().right -
          parseFloat(getComputedStyle(el).paddingRight),
        headingRight: heading.getBoundingClientRect().right,
        headingLines: lines(heading),
        buttonTops: buttons.map((b) => b.getBoundingClientRect().top),
        buttonRights: buttons.map((b) => b.getBoundingClientRect().right),
        buttonLines: buttons.map(lines),
      };
    });

    await testInfo.attach('metrics.json', {
      body: JSON.stringify(metrics, null, 2),
      contentType: 'application/json',
    });

    expect(
      metrics.elementsOutsideAlert,
      'nothing sticks out of the alert',
    ).toEqual([]);
    expect(metrics.headingLines, 'heading wraps').toBeGreaterThan(1);
    expect(metrics.headingRight, 'heading right edge').toBeLessThan(
      metrics.contentRight + TOLERANCE,
    );
    expect(metrics.buttonTops[1], 'actions sit side by side').toBeCloseTo(
      metrics.buttonTops[0],
      0,
    );
    expect(metrics.buttonLines, 'action labels stay on one line').toEqual([
      1, 1,
    ]);
    for (const right of metrics.buttonRights) {
      expect(right, 'action right edge').toBeLessThan(
        metrics.contentRight + TOLERANCE,
      );
    }
  });
}

/**
 * The layout must follow the width of the alert, not just the viewport: a
 * narrow alert (for example in a sidebar) on a wide screen must still wrap a
 * long heading and keep its content and actions inside it.
 */
test('a long heading wraps inside a narrow alert in a 1100px wide viewport', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1100, height: 700 });
  await openStory(page, ACTIONS_STORY_URL);

  const alert = page.locator('.ids-alert').first();
  await expect(alert).toBeVisible();
  await alert.evaluate((el) => {
    el.style.width = '300px';
    (el.querySelector('h2') as HTMLElement).textContent =
      'Unable to load your verification method';
  });

  const metrics = await alert.evaluate((el) => {
    // Elements inside the alert whose box extends past its left or right edge
    const outsideAlert = (root: Element) => {
      const box = root.getBoundingClientRect();
      return Array.from(root.querySelectorAll('*'))
        .filter((node) => {
          const rect = node.getBoundingClientRect();
          return rect.right > box.right + 0.75 || rect.left < box.left - 0.75;
        })
        .map(
          (node) => `${node.tagName.toLowerCase()}.${node.classList[0] ?? ''}`,
        );
    };
    const heading = el.querySelector('h2') as HTMLElement;
    const buttons = Array.from(el.querySelectorAll('button')).filter(
      (button) => button.textContent?.trim() === 'Action',
    );
    const lines = (node: Element) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      return range.getClientRects().length;
    };

    return {
      // Checked against the alert rather than the page, so unrelated page
      // content (which differs by OS and font) can't affect the result.
      elementsOutsideAlert: outsideAlert(el),
      contentRight:
        el.getBoundingClientRect().right -
        parseFloat(getComputedStyle(el).paddingRight),
      headingRight: heading.getBoundingClientRect().right,
      headingLines: lines(heading),
      buttonTops: buttons.map((b) => b.getBoundingClientRect().top),
      buttonRights: buttons.map((b) => b.getBoundingClientRect().right),
      buttonLines: buttons.map(lines),
    };
  });

  await testInfo.attach('metrics.json', {
    body: JSON.stringify(metrics, null, 2),
    contentType: 'application/json',
  });

  expect(
    metrics.elementsOutsideAlert,
    'nothing sticks out of the alert',
  ).toEqual([]);
  expect(metrics.headingLines, 'heading wraps').toBeGreaterThan(1);
  expect(metrics.headingRight, 'heading right edge').toBeLessThan(
    metrics.contentRight + TOLERANCE,
  );
  expect(metrics.buttonTops[1], 'actions sit side by side').toBeCloseTo(
    metrics.buttonTops[0],
    0,
  );
  expect(metrics.buttonLines, 'action labels stay on one line').toEqual([1, 1]);
  for (const right of metrics.buttonRights) {
    expect(right, 'action right edge').toBeLessThan(
      metrics.contentRight + TOLERANCE,
    );
  }
});
