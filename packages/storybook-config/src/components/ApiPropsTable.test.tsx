import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiPropsTable } from './ApiPropsTable';

// Mocks
const table = vi.hoisted(() => ({
  argTypes: {},
  lastProps: {},
}));

const docgen = vi.hoisted(() => ({
  subscribe: vi.fn(),
  merge: vi.fn(),
}));

vi.mock('@storybook/addon-docs/blocks', () => ({
  useOf: () => ({
    preparedMeta: {
      id: 'components-button',
      argTypes: table.argTypes,
      parameters: { docs: {} },
      initialArgs: { children: 'Button' },
    },
  }),
  PureArgsTable: (props: Record<string, unknown>) => {
    table.lastProps = props;
    return <div>{props.isLoading ? 'Loading props' : 'Props table'}</div>;
  },
}));

vi.mock('storybook/preview-api', () => ({
  getService: () => ({ queries: { docgen: { subscribe: docgen.subscribe } } }),
}));

vi.mock('storybook/internal/docs-tools', () => ({
  mergeServiceArgTypes: docgen.merge,
}));

// Helper Functions
const setDocgenServer = (enabled: boolean) => {
  (globalThis as { FEATURES?: { docgenServer?: boolean } }).FEATURES = {
    docgenServer: enabled,
  };
};

describe('ApiPropsTable', () => {
  afterEach(() => {
    delete (globalThis as { FEATURES?: unknown }).FEATURES;
    vi.clearAllMocks();
  });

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

  describe('with server-side docgen', () => {
    it('shows a loading table until docgen has loaded', () => {
      setDocgenServer(true);
      render(<ApiPropsTable />);

      expect(screen.getByText('Loading props')).toBeInTheDocument();
      expect(docgen.subscribe).toHaveBeenCalledWith(
        { id: 'components-button' },
        expect.any(Function),
      );
    });

    it('adds the props found by docgen to the declared arg types', () => {
      setDocgenServer(true);
      table.argTypes = { append: { name: 'append' } };
      const payload = { name: 'IressButton' };
      docgen.merge.mockReturnValue({
        active: { name: 'active' },
        append: { name: 'append' },
      });
      render(<ApiPropsTable />);

      const onState = docgen.subscribe.mock.calls[0]?.[1] as (
        state: Record<string, unknown>,
      ) => void;
      act(() => onState({ data: payload, isInitialLoading: false }));

      expect(docgen.merge).toHaveBeenCalledWith({
        payload,
        storyId: 'components-button',
        parameters: { docs: {} },
        initialArgs: { children: 'Button' },
        customArgTypes: { append: { name: 'append' } },
      });
      expect(table.lastProps).toMatchObject({
        rows: { active: { name: 'active' }, append: { name: 'append' } },
      });
    });
  });
});
