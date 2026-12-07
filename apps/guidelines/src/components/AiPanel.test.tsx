import { render, screen } from '@testing-library/react';
import { AiPanel } from './AiPanel';

vi.mock('@iress-oss/ids-components', () => ({
  IressButton: ({
    children,
    href,
    ...props
  }: React.PropsWithChildren<{ href?: string }>) => (
    <a href={href} data-testid="ids-button" {...props}>
      {children}
    </a>
  ),
  IressTooltip: ({
    children,
    tooltipText,
  }: React.PropsWithChildren<{ tooltipText?: string }>) => (
    <div data-testid="ids-tooltip" data-tooltip={tooltipText}>
      {children}
    </div>
  ),
}));

describe('AiPanel', () => {
  it('renders the Ask Iris button', () => {
    render(<AiPanel />);
    expect(screen.getByText('🌸 Ask Iris')).toBeInTheDocument();
  });

  it('opens the AI page until the Glean agent exists', () => {
    render(<AiPanel />);
    const link = screen.getByTestId('ids-button');
    expect(link).toHaveAttribute('href', '#/get-started/ai');
    expect(link).not.toHaveAttribute('target');
  });

  it('opens the Glean agent in a new tab when it is set', () => {
    render(<AiPanel irisUrl="https://app.glean.com/chat/agents/iris" />);
    const link = screen.getByTestId('ids-button');
    expect(link).toHaveAttribute(
      'href',
      'https://app.glean.com/chat/agents/iris',
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('has a tooltip with helpful description', () => {
    render(<AiPanel />);
    const tooltip = screen.getByTestId('ids-tooltip');
    expect(tooltip.dataset.tooltip).toContain('Ask Iris');
  });
});
