import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiPropsTable } from './ApiPropsTable';

// Mocks
interface TableMock {
  argTypes: Record<string, unknown>;
  lastProps: Record<string, unknown>;
}

const table = vi.hoisted(
  (): TableMock => ({
    argTypes: {},
    lastProps: {},
  }),
);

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
    expect(table.lastProps.sort).toBe('alpha');
    expect(table.lastProps.updateArgs).toBeUndefined();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });

  it('toggles the styling props shown in the table', async () => {
    table.argTypes = {
      mode: { name: 'mode' },
      stylingProps: { name: 'Show styling props' },
      p: { name: 'p', if: { arg: 'stylingProps' } },
    };
    render(<ApiPropsTable />);

    expect(Object.keys(table.lastProps.rows as object)).toEqual(['mode', 'p']);
    expect(table.lastProps.args).toEqual({ stylingProps: false });

    await userEvent.click(screen.getByRole('switch'));
    expect(table.lastProps.args).toEqual({ stylingProps: true });
  });
});
