import { expect, test, type Locator } from '@playwright/test';
import { openStory } from './helpers/openStory';

async function colours(button: Locator) {
  return button.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      background: style.backgroundColor,
      border: style.borderColor,
      color: style.color,
    };
  });
}

for (const { story, containers } of [
  {
    story: 'components-alert--action-states',
    containers: ['danger-alert', 'neutral-alert'],
  },
  {
    story: 'components-modal--action-states',
    containers: ['status-modal'],
  },
]) {
  test(`${story} uses button disabled colours for disabled and loading actions`, async ({
    page,
  }) => {
    await openStory(page, `/iframe.html?viewMode=story&id=${story}`);

    for (const container of containers) {
      for (const mode of ['Tertiary', 'Secondary']) {
        const reference = page.getByRole('button', {
          name: `Reference ${mode.toLowerCase()}`,
        });
        const expected = await colours(reference);

        for (const state of ['disabled', 'loading']) {
          const action = page
            .getByTestId(container)
            .getByRole('button', { name: `${mode} ${state}` });
          await expect(action).toBeVisible();
          await expect.poll(() => colours(action)).toEqual(expected);
          await action.hover();
          await expect.poll(() => colours(action)).toEqual(expected);
          await page.mouse.move(0, 0);
        }
      }

      const enabled = page
        .getByTestId(container)
        .getByRole('button', { name: 'Secondary enabled' });
      expect((await colours(enabled)).background).not.toBe(
        (
          await colours(
            page.getByRole('button', { name: 'Reference secondary' }),
          )
        ).background,
      );
    }
  });
}
