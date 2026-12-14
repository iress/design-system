import { expect, test, type Locator } from '@playwright/test';
import { openStory } from './helpers/openStory';

async function colours(button: Locator) {
  return button.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      background: style.backgroundColor,
      border: style.borderColor,
      color: style.color,
      shadow: style.boxShadow,
    };
  });
}

async function disabledColours(button: Locator, mode: string) {
  return button.evaluate((element, buttonMode) => {
    const style = getComputedStyle(element);
    const sample = document.createElement('span');
    element.appendChild(sample);
    const token = (level: number) => {
      sample.style.color = style.getPropertyValue(
        `--colors-colour.neutral.${level}`,
      );
      return getComputedStyle(sample).color;
    };
    const result = {
      background: token(20),
      border: token(buttonMode === 'Secondary' ? 40 : 70),
      color: token(70),
      shadow: 'none',
    };
    sample.remove();
    return result;
  }, mode);
}

for (const { story, containers, actions } of [
  {
    story: 'components-alert--action-states',
    containers: ['danger-alert', 'neutral-alert'],
    actions: [
      { name: 'Tertiary disabled', mode: 'Tertiary' },
      { name: 'Tertiary loading', mode: 'Tertiary' },
      { name: 'Secondary disabled', mode: 'Secondary' },
      { name: 'Secondary loading', mode: 'Secondary' },
    ],
  },
  {
    story: 'components-modal--action-states',
    containers: ['status-modal'],
    actions: [
      { name: 'Cancel', mode: 'Tertiary' },
      { name: 'Delete', mode: 'Secondary' },
    ],
  },
  {
    story: 'components-modal--action-states-alternate',
    containers: ['status-modal'],
    actions: [
      { name: 'Cancel', mode: 'Tertiary' },
      { name: 'Delete', mode: 'Secondary' },
    ],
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
      for (const { name, mode } of actions) {
        const action = page
          .getByTestId(container)
          .getByRole('button', { name });
        await expect(action).toBeVisible();
        await page.mouse.move(0, 0);
        const expected = await disabledColours(action, mode);
        await expect.poll(() => colours(action)).toEqual(expected);
        await action.hover();
        await expect.poll(() => colours(action)).toEqual(expected);
      }

      if (story === 'components-alert--action-states') {
        const enabled = page
          .getByTestId(container)
          .getByRole('button', { name: 'Secondary enabled' });
        await page.mouse.move(0, 0);
        const before = await colours(enabled);
        await enabled.hover();
        expect((await colours(enabled)).background).not.toBe(before.background);
      }
    }
  });
}
