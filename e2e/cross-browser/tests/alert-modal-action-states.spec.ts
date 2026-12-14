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
    containers: [
      { id: 'danger-alert', status: 'danger' },
      { id: 'neutral-alert', status: 'neutral' },
    ],
  },
  {
    story: 'components-modal--action-states',
    containers: [{ id: 'status-modal', status: 'danger' }],
  },
]) {
  test(`${story} uses button disabled colours for disabled and loading actions`, async ({
    page,
  }) => {
    await openStory(page, `/iframe.html?viewMode=story&id=${story}`);
    await page.addStyleTag({
      content: '*, *::before, *::after { transition: none !important; }',
    });

    for (const container of containers) {
      for (const mode of ['Tertiary', 'Secondary']) {
        const reference = page.getByTestId(
          `reference-${container.status}-${mode.toLowerCase()}`,
        );
        await page.mouse.move(0, 0);
        const expected = await colours(reference);
        await reference.hover();
        const expectedHover = await colours(reference);
        await page.mouse.move(0, 0);

        for (const state of ['disabled', 'loading']) {
          const action = page
            .getByTestId(container.id)
            .getByRole('button', { name: `${mode} ${state}` });
          await expect(action).toBeVisible();
          await expect.poll(() => colours(action)).toEqual(expected);
          await action.hover();
          await expect.poll(() => colours(action)).toEqual(expectedHover);
          await page.mouse.move(0, 0);
        }
      }

      const enabled = page
        .getByTestId(container.id)
        .getByRole('button', { name: 'Secondary enabled' });
      expect((await colours(enabled)).background).not.toBe(
        (
          await colours(
            page.getByTestId(`reference-${container.status}-secondary`),
          )
        ).background,
      );
    }
  });
}
