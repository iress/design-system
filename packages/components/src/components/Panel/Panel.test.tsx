import { screen, render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { IressPanel } from '.';
import { GlobalCSSClass } from '@/enums';

describe('IressPanel', () => {
  describe('props', () => {
    it('renders the correct default classes', () => {
      render(<IressPanel className="test-class">Hello</IressPanel>);

      const panel = screen.getByText('Hello');
      expect(panel).toHaveClass('test-class', GlobalCSSClass.Panel);
    });
  });

  describe('accessibility', () => {
    it('should not have basic accessibility issues', async () => {
      const { container } = render(<IressPanel>Test Panel</IressPanel>);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });
});

describe('IressPanel analytics', () => {
  it('adds data-analytics from analytics', () => {
    render(
      <IressPanel
        data-testid="panel"
        analytics={{ page: 'dashboard', action: 'view', target: 'summary' }}
      >
        Content
      </IressPanel>,
    );
    expect(screen.getByTestId('panel')).toHaveAttribute(
      'data-analytics',
      'dashboard-view-summary',
    );
  });
});
