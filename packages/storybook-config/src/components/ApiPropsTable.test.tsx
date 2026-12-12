import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiPropsTable } from './ApiPropsTable';

// Mocks
const table = vi.hoisted(() => ({
  argTypes: {},
  lastProps: {},
}));

vi.mock('@storybook/addon-docs/blocks', () => ({
  useOf: () => ({ preparedMeta: { argTypes: table.argTypes } }),
  PureArgsTable: (props: Record<string, unknown>) => {
    table.lastProps = props;
    return <div>Props table</div>;
  },
}));

describe('ApiPropsTable', () => {
  it('sorts props alphabetically without editable controls', () => {
    table.argTypes = { mode: { name: 'mode' } };
    render(<ApiPropsTable />);

    expect(screen.getByText('Props table')).toBeInTheDocument();
    expect(table.lastProps).toMatchObject({ sort: 'alpha' });
    expect(table.lastProps).not.toHaveProperty('updateArgs');
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });

  it('toggles the styling props shown in the table', async () => {
    table.argTypes = {
      mode: { name: 'mode' },
      stylingProps: { name: 'Show styling props' },
      p: { name: 'p', if: { arg: 'stylingProps' } },
    };
    render(<ApiPropsTable />);

    expect(table.lastProps).toEqual(
      expect.objectContaining({
        rows: {
          mode: { name: 'mode' },
          p: { name: 'p', if: { arg: 'stylingProps' } },
        },
        args: { stylingProps: false },
      }),
    );

    await userEvent.click(screen.getByRole('switch'));
    expect(table.lastProps).toMatchObject({ args: { stylingProps: true } });
  });
});
