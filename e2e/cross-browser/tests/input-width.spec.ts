import { expect, test } from '@playwright/test';

/**
 * Reported against @iress-oss/ids-components 6.6.0: IressInput with
 * type="text" and type="number" appears at a different width from other
 * inputs in Chromium browsers. Not reproduced on macOS Chromium.
 *
 * This spec checks two things on every platform and browser:
 *  1. Each preset width renders the same wrapper width for every input type
 *     (asserted).
 *  2. Whether a typical value is clipped by the padding and, for number
 *     inputs, the spinner (recorded only, so Windows and macOS numbers can be
 *     compared without failing the run).
 *
 * The Sizing story only renders type="text", so the type is switched in the
 * DOM. Width comes from CSS classes, so this does not depend on React state.
 */
const STORY_URL = '/iframe.html?viewMode=story&id=components-input--sizing';
const TYPES = ['text', 'number', 'email'] as const;
const SAMPLE_VALUE = '123456789';

test('preset widths are the same for every input type', async ({
  page,
}, testInfo) => {
  await page.goto(STORY_URL);
  await expect(page.locator('input').first()).toBeVisible();

  const results = await page.evaluate(
    ({ types, value }) => {
      const inputs = [...document.querySelectorAll('input')];
      return types.map((type) => ({
        type,
        inputs: inputs.map((input) => {
          input.type = type;
          input.value = value;
          const style = getComputedStyle(input);
          return {
            wrapperWidth: input.parentElement!.getBoundingClientRect().width,
            inputWidth: input.getBoundingClientRect().width,
            clientWidth: input.clientWidth,
            scrollWidth: input.scrollWidth,
            minWidth: style.minWidth,
            paddingInline: `${style.paddingLeft} ${style.paddingRight}`,
          };
        }),
      }));
    },
    { types: [...TYPES], value: SAMPLE_VALUE },
  );

  await testInfo.attach('metrics.json', {
    body: JSON.stringify(
      { userAgent: await page.evaluate(() => navigator.userAgent), results },
      null,
      2,
    ),
    contentType: 'application/json',
  });

  const [baseline, ...others] = results;
  for (const other of others) {
    other.inputs.forEach((input, index) => {
      expect(
        input.wrapperWidth,
        `${other.type} vs ${baseline.type} wrapper width, input ${index}`,
      ).toBeCloseTo(baseline.inputs[index].wrapperWidth, 1);
    });
  }
});
