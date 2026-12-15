import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { IressAlert, alert as alertStyles } from '.';
import { GlobalCSSClass } from '@/enums';
import { STATUSES } from '@/constants';
import { Statuses } from '@/types';
import { IressIconProps } from '../Icon';

const ALERT_ICONS: Record<Statuses, IressIconProps['name']> = {
  danger: 'cancel',
  info: 'info',
  success: 'check_circle',
  warning: 'error',
};

describe('IressAlert', () => {
  describe('Default rendering', () => {
    it('should render the component with the correct content and classes', () => {
      const { getByTestId, getByText } = render(
        <IressAlert data-testid="test-component" className="test-class">
          Content
        </IressAlert>,
      );

      getByText('Content');
      const component = getByTestId('test-component');
      expect(component).toHaveClass(
        alertStyles({ status: 'info' }).alert!,
        GlobalCSSClass.Alert,
      );
    });

    it('renders an info alert by default', () => {
      const { getByTestId } = render(
        <IressAlert data-testid="test-component" />,
      );

      const component = getByTestId('test-component');
      expect(component).toHaveClass(alertStyles({ status: 'info' }).alert!);
    });

    it('renders no heading and no footer by default', () => {
      const screen = render(<IressAlert data-testid="test-component" />);

      expect(
        screen.queryByTestId('test-component__heading'),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId('test-component__footer'),
      ).not.toBeInTheDocument();
    });

    it('renders with the correct data-testids', () => {
      const screen = render(
        <IressAlert
          data-testid="test-component"
          className="test-class"
          heading="Heading"
        >
          Content
        </IressAlert>,
      );

      expect(screen.getByTestId('test-component')).toBeInTheDocument();
      expect(screen.getByTestId('test-component__heading')).toBeInTheDocument();
    });
  });

  describe('footer', () => {
    it.each(['danger', 'neutral'] as const)(
      'keeps disabled %s action colours on hover without hiding focus',
      (status) => {
        const action = alertStyles.raw({ status }).action;
        expect(action).toHaveProperty(
          ['&.button__root--disabled_true', '_hover'],
          { backgroundColor: 'colour.neutral.20', color: 'colour.neutral.70' },
        );
        expect(action).toHaveProperty(
          ['&.button__root--disabled_true', '_focusVisible'],
          { focusable: 'true' },
        );
        expect(action).toHaveProperty(
          [
            '&.button__root--mode_secondary.button__root--disabled_true',
            '_hover',
          ],
          { borderColor: 'colour.neutral.40' },
        );
        expect(action).toHaveProperty(
          [
            '&.button__root--mode_tertiary.button__root--disabled_true',
            '_hover',
          ],
          { borderColor: 'colour.neutral.70' },
        );
      },
    );

    it('forwards data and ARIA attributes to action buttons', () => {
      const { getByRole } = render(
        <IressAlert
          status="warning"
          actions={[
            {
              children: 'Continue',
              'data-analytics': 'confirm-button',
              'data-step': 2,
              'data-confirm': true,
              'aria-label': 'Confirm action',
              'aria-describedby': 'confirmation-description',
            },
          ]}
        />,
      );

      const button = getByRole('button', { name: 'Confirm action' });
      expect(button).toHaveAttribute('data-analytics', 'confirm-button');
      expect(button).toHaveAttribute('data-step', '2');
      expect(button).toHaveAttribute('data-confirm', 'true');
      expect(button).toHaveAttribute(
        'aria-describedby',
        'confirmation-description',
      );
    });

    describe('footer', () => {
      it('should not render footer when footer prop is undefined', () => {
        const screen = render(
          <IressAlert data-testid="test-component">Content</IressAlert>,
        );
        expect(
          screen.queryByTestId('test-component__footer'),
        ).not.toBeInTheDocument();
      });

      it('renders footer content with correct classes', () => {
        const screen = render(
          <IressAlert
            data-testid="test-component"
            footer={
              <div data-testid="footer">
                <button>Action</button>
              </div>
            }
          />,
        );

        const { getByTestId, getByRole } = screen;
        const component = getByTestId('test-component');
        expect(component).toHaveClass(alertStyles({ status: 'info' }).alert!);

        const footer = getByTestId('footer');
        expect(footer).toBeInTheDocument();

        const button = getByRole('button');
        expect(button).toBeInTheDocument();
        expect(button).toHaveTextContent('Action');
      });

      it('supports multiple footer elements', () => {
        const { getByRole } = render(
          <IressAlert
            footer={
              <>
                <button>Action 1</button>
                <button>Action 2</button>
              </>
            }
          />,
        );
        expect(getByRole('button', { name: 'Action 1' })).toBeInTheDocument();
        expect(getByRole('button', { name: 'Action 2' })).toBeInTheDocument();
      });
    });
  });

  describe('headings', () => {
    it(`renders the node directly if a node is passed to the heading prop`, () => {
      const screen = render(
        <IressAlert
          heading={<span data-testid="custom-heading">Heading</span>}
        />,
      );

      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
      expect(screen.getByTestId('custom-heading')).toHaveTextContent('Heading');
    });
  });

  describe('status', () => {
    const statusArr = STATUSES.map((status) => [status, status]);
    it.each(statusArr)(
      'renders a %s alert if the status is set to %s',
      (status) => {
        const { getByTestId, getByRole } = render(
          <IressAlert data-testid="test-component" status={status} />,
        );

        const component = getByTestId('test-component');
        expect(component).toHaveClass(alertStyles({ status }).alert!);
        const icon = getByRole('img');
        expect(icon).toHaveAttribute('aria-label', `${status}: `);
        expect(icon).toHaveTextContent(ALERT_ICONS[status]);
      },
    );
  });

  describe('multiLine', () => {
    it('applies multiLine styling when multiLine is true', () => {
      const screen = render(
        <IressAlert data-testid="test-component" multiLine={true}>
          This is a longer alert message that might span multiple lines and
          needs additional spacing.
        </IressAlert>,
      );

      const component = screen.getByTestId('test-component');
      expect(component).toHaveClass(
        alertStyles({ status: 'info', multiLine: true }).alert!,
      );
    });

    it('applies default styling when multiLine is false', () => {
      const screen = render(
        <IressAlert data-testid="test-component" multiLine={false}>
          Short alert message
        </IressAlert>,
      );

      const component = screen.getByTestId('test-component');
      expect(component).toHaveClass(
        alertStyles({ status: 'info', multiLine: false }).alert!,
      );
    });

    it('applies default styling when multiLine is not provided', () => {
      const screen = render(
        <IressAlert data-testid="test-component">
          Short alert message
        </IressAlert>,
      );

      const component = screen.getByTestId('test-component');
      // multiLine defaults to false
      expect(component).toHaveClass(
        alertStyles({ status: 'info', multiLine: false }).alert!,
      );
    });
  });

  describe('accessibility', () => {
    it('should not have basic accessibility issues', async () => {
      const { container } = render(
        <>
          <IressAlert>Content</IressAlert>
          <IressAlert heading="This is a heading">With heading</IressAlert>
        </>,
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });
});
