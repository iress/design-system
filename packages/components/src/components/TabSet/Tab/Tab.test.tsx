import { RenderResult, render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { vi } from 'vitest';
import { IressTab, IressTabProps, IressTabSet } from '..';
import { tab, tabPill } from './Tab.styles';
import { GlobalCSSClass } from '@/enums';
import userEvent from '@testing-library/user-event';

const TEST_ID = 'test-component';
const LABEL = 'label';

function renderComponent(
  props: Partial<IressTabProps> = {},
  renderFn: typeof render = render,
): RenderResult {
  return renderFn(
    <IressTab {...props} data-testid={TEST_ID} label={props.label ?? LABEL} />,
  );
}

describe('IressTab', () => {
  it('renders the component with the correct text and classes', () => {
    const screen = renderComponent({
      children: 'Label',
      className: 'test-class',
    });

    const button = screen.getByRole('button', { name: LABEL });

    expect(button).toBeInTheDocument();
    expect(button).toHaveClass(`test-class ${tab()}`, GlobalCSSClass.Tab);
    expect(button).toHaveAttribute('type', 'button');
  });

  it('renders the component with the correct data-testid', () => {
    const screen = renderComponent({
      children: 'Label',
      className: 'test-class',
    });

    expect(screen.getByTestId(TEST_ID)).toBeInTheDocument();
  });

  describe('props', () => {
    describe('active', () => {
      it('sets the tab to active', () => {
        const screen = renderComponent({
          active: true,
        });

        const button = screen.getByRole('button');
        expect(button).toHaveClass(tab({ active: true }));
      });
    });
  });

  describe('pill', () => {
    it('renders the pill after the label and includes it in the name', () => {
      const screen = renderComponent({ label: 'Comments', pill: 2 });

      const button = screen.getByRole('button', { name: 'Comments 2' });
      const pill = screen.getByText('2');

      expect(button).toContainElement(pill);
      expect(pill).toHaveClass(tabPill());
    });

    it('renders a zero count', () => {
      const screen = renderComponent({ label: 'Comments', pill: 0 });

      expect(screen.getByText('0')).toHaveClass(tabPill());
    });

    it('does not render a pill when it is empty', () => {
      const screen = renderComponent({ label: 'Comments', pill: '' });

      const button = screen.getByRole('button', { name: 'Comments' });

      expect(button.querySelector('span')).not.toBeInTheDocument();
    });

    it.each([false, true, null, undefined, [], [null, false]])(
      'does not render a pill when it is %j',
      (pill) => {
        const screen = renderComponent({ label: 'Comments', pill });

        const button = screen.getByRole('button', { name: 'Comments' });

        expect(button.querySelector('span')).not.toBeInTheDocument();
      },
    );

    it('does not render a pill when the pill object content is false', () => {
      const screen = renderComponent({
        label: 'Comments',
        pill: { children: false, mode: 'danger' },
      });

      const button = screen.getByRole('button', { name: 'Comments' });

      expect(button.querySelector('span')).not.toBeInTheDocument();
    });

    it('uses the status colour from the pill mode', () => {
      const screen = renderComponent({
        label: 'Overdue',
        pill: { children: 3, mode: 'danger' },
      });

      expect(screen.getByText('3')).toHaveClass(tabPill({ mode: 'danger' }));
    });

    it('uses the neutral colour when the pill object has no mode', () => {
      const screen = renderComponent({
        label: 'Comments',
        pill: { children: 2 },
      });

      expect(screen.getByText('2')).toHaveClass(tabPill());
    });

    it('does not render a pill when the pill object content is empty', () => {
      const screen = renderComponent({
        label: 'Comments',
        pill: { children: '', mode: 'danger' },
      });

      const button = screen.getByRole('button', { name: 'Comments' });

      expect(button.querySelector('span')).not.toBeInTheDocument();
    });

    it('renders a React element as the pill content, not as props', () => {
      const screen = renderComponent({
        label: 'Comments',
        pill: <strong>New</strong>,
      });

      const pill = screen.getByText('New');

      expect(pill.tagName).toBe('STRONG');
      expect(pill.parentElement).toHaveClass(tabPill());
    });

    it('keeps the status colour on an active primary tab', () => {
      const screen = render(
        <IressTabSet defaultSelected={0}>
          <IressTab label="Overdue" pill={{ children: 3, mode: 'danger' }} />
        </IressTabSet>,
      );

      expect(screen.getByText('3')).toHaveClass(
        tabPill({ active: true, mode: 'danger', tabSetType: 'primary' }),
      );
      expect(screen.getByText('3')).not.toHaveClass(
        tabPill({ active: true, tabSetType: 'primary' }),
      );
    });

    it('uses the active styling on an active primary tab', () => {
      const screen = render(
        <IressTabSet defaultSelected={0}>
          <IressTab label="Comments" pill={2} />
          <IressTab label="Checklist" pill="3/6" />
        </IressTabSet>,
      );

      expect(screen.getByText('2')).toHaveClass(
        tabPill({ active: true, tabSetType: 'primary' }),
      );
      expect(screen.getByText('3/6')).toHaveClass(
        tabPill({ active: false, tabSetType: 'primary' }),
      );
    });
  });

  describe('keyboard navigation with inputs', () => {
    it('should not trigger tab navigation when arrow keys are pressed inside an input', async () => {
      const onChange = vi.fn();
      const screen = render(
        <IressTabSet onChange={onChange}>
          <IressTab label="Tab 1" value="tab-1">
            <input data-testid="input-1" type="text" />
          </IressTab>
          <IressTab label="Tab 2" value="tab-2">
            <input data-testid="input-2" type="text" />
          </IressTab>
        </IressTabSet>,
      );

      const tabs = screen.getAllByRole('tab');
      const input = screen.getByTestId('input-1');

      // Focus on the input inside the first tab
      await userEvent.click(input);
      expect(input).toHaveFocus();

      // Press arrow keys - these should NOT trigger tab navigation
      await userEvent.keyboard('a{ArrowLeft}{ArrowRight}');

      // Verify that onChange was not called (no tab navigation occurred)
      expect(onChange).not.toHaveBeenCalled();

      // Verify the first tab is still selected
      expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
      expect(tabs[1]).toHaveAttribute('aria-selected', 'false');
    });
  });

  describe('accessibility', () => {
    it('should not have basic accessibility issues', async () => {
      const screen = renderComponent({
        children: 'Label',
      });
      const results = await axe(screen.container);
      expect(results).toHaveNoViolations();
    });
  });
});
