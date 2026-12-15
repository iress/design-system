import { act, render, screen, waitFor } from '@testing-library/react';
import { it } from 'vitest';
import { axe } from 'jest-axe';
import { select } from './Select.styles';
import {
  MOCK_LABEL_VALUES,
  MOCK_LARGE_LABEL_VALUES_DATASET,
  mockAsyncSearchLabelValues,
} from '@/mocks/generateLabelValues';
import userEvent from '@testing-library/user-event';
import { IressSelect, SelectRef, type IressSelectProps } from './Select';
import { toArray } from '@helpers/formatting/toArray';
import { button } from '../Button';
import { menuItem } from '../Menu';
import { createRef, type FormEvent } from 'react';
import { IressLabel } from '../Label';
import { IressSelectMenu } from './SelectMenu/SelectMenu';
import { IressSelectLabel } from './SelectLabel/SelectLabel';
import { IressForm } from '@/patterns/Form/Form';
import { IressFormField } from '@/patterns/Form/FormField/FormField';
import { IressButton } from '@/components/Button';
import { type FormRef } from '@/patterns/Form';
import { useRef } from 'react';
import { IressProvider } from '@/components/Provider';

describe('IressSelect', () => {
  const classes = select();

  it('renders a single select with the correct defaults', async () => {
    const onChange = vi.fn();

    render(
      <IressSelect
        options={MOCK_LABEL_VALUES}
        data-testid="test-component"
        onChange={onChange}
      />,
    );

    const select = screen.getByTestId('test-component');
    expect(select).toHaveClass(classes.root!);

    const combobox = screen.getByRole('combobox');
    expect(combobox).toBeInTheDocument();

    const popover = screen.getByTestId('test-component__content');
    expect(popover).not.toBeVisible();

    const hiddenInput = screen.getByTestId('test-component__hidden-input');
    expect(hiddenInput).toHaveValue('');

    await userEvent.click(combobox);
    expect(popover).toBeVisible();

    const options = await screen.findAllByRole('option');
    expect(options).toHaveLength(MOCK_LABEL_VALUES.length);

    await userEvent.click(options[0]);

    expect(popover).not.toBeVisible();

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        target: { value: MOCK_LABEL_VALUES[0].value },
      }),
      MOCK_LABEL_VALUES[0].value,
      MOCK_LABEL_VALUES[0],
    );
    expect(hiddenInput).toHaveValue(String(MOCK_LABEL_VALUES[0].value));
  });

  describe('interactions copied from native select', () => {
    it.each([
      'default',
      'custom portalled',
      'custom modal',
      'group padding',
    ] as const)(
      'preserves keyboard navigation after clicking a group label with %s rendering',
      async (rendering) => {
        const onChange = vi.fn();
        const portalRoot =
          rendering === 'custom modal'
            ? render(
                <div role="dialog" aria-label="Choose a country" />,
              ).getByRole('dialog')
            : document.body;
        const options = [
          {
            label: 'Favourites',
            children: [
              { label: 'Australia', value: 'au' },
              { label: 'Canada', value: 'ca' },
            ],
          },
          {
            label: 'All countries',
            children: [
              { label: 'France', value: 'fr' },
              { label: 'Germany', value: 'de' },
            ],
          },
        ];
        const customProps: Partial<IressSelectProps> =
          rendering === 'custom portalled' || rendering === 'custom modal'
            ? {
                container: portalRoot,
                renderLabel: ({ value }) => (
                  <IressSelectLabel role="combobox" selected={value} />
                ),
                renderOptions: ({ results, value, handleMenuChange }) => (
                  <IressSelectMenu
                    items={results}
                    selected={value}
                    onChange={handleMenuChange}
                  />
                ),
              }
            : {};

        render(
          <IressSelect
            {...customProps}
            options={options}
            onChange={onChange}
          />,
          rendering === 'custom modal' ? { container: portalRoot } : undefined,
        );

        const combobox = await screen.findByRole('combobox');
        await userEvent.tab();
        await userEvent.keyboard('{Enter}');

        const australia = await screen.findByRole('option', {
          name: 'Australia',
        });
        expect(australia).toHaveClass(
          menuItem({ isActiveInPopover: true }).root!,
        );

        const heading = screen.getByRole('heading', { name: 'All countries' });
        if (rendering === 'custom modal') {
          expect(screen.getByRole('dialog')).toContainElement(heading);
        }
        await userEvent.click(
          rendering === 'group padding' ? heading.parentElement! : heading,
        );
        expect(combobox).toHaveFocus();
        expect(combobox).toHaveAttribute('aria-expanded', 'true');
        expect(onChange).not.toHaveBeenCalled();

        await userEvent.keyboard('{ArrowDown}');
        expect(combobox).toHaveAttribute(
          'aria-activedescendant',
          screen.getByRole('option', { name: 'Canada' }).id,
        );
        await userEvent.keyboard('{ArrowUp}');
        expect(combobox).toHaveAttribute('aria-activedescendant', australia.id);
        await userEvent.keyboard('{Enter}');

        expect(onChange).toHaveBeenCalledWith(
          expect.anything(),
          'au',
          options[0].children[0],
        );
        expect(combobox).toHaveTextContent('Australia');
        expect(combobox).toHaveAttribute('aria-expanded', 'false');
      },
    );

    it('returns focus to the activator when clicking the activator', async () => {
      render(<IressSelect options={MOCK_LABEL_VALUES} />);

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      await screen.findByRole('option', {
        name: MOCK_LABEL_VALUES[0].label,
      });

      await userEvent.click(combobox);

      expect(combobox).toHaveFocus();
    });

    it('returns focus to the activator when using the escape key', async () => {
      render(<IressSelect options={MOCK_LABEL_VALUES} />);

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      await screen.findByRole('option', {
        name: MOCK_LABEL_VALUES[0].label,
      });

      await userEvent.keyboard('{Escape}');

      expect(combobox).toHaveFocus();
    });
  });

  describe('props', () => {
    describe('autoHighlight', () => {
      it('highlights first option by default', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select an item"
            options={() => mockAsyncSearchLabelValues()}
            debounceThreshold={0}
          />,
        );

        const activator = screen.getByRole('button', {
          name: 'Select an item',
        });
        await userEvent.click(activator);

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });

        // type in combobox and then wait for options to appear
        await userEvent.type(combobox, 'op');
        const options = await screen.findAllByRole('option');

        // first option should be highlighted
        // TODO: this should be aria-activedescendant, but floating ui is not setting it on first load when autoHighlight is true, so using the class instead
        expect(options[0]).toHaveClass(
          menuItem({ isActiveInPopover: true }).root!,
        );
      });

      it('does not highlight first option if set to false', async () => {
        render(
          <IressSelect
            autoHighlight={false}
            data-testid="test-component"
            placeholder="Select an item"
            options={() => mockAsyncSearchLabelValues()}
            debounceThreshold={0}
          />,
        );

        const activator = screen.getByRole('button', {
          name: 'Select an item',
        });
        await userEvent.click(activator);

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });

        // type in combobox and then wait for options to appear
        await userEvent.type(combobox, 'op');
        const options = await screen.findAllByRole('option');

        // first option should not be highlighted
        // TODO: this should be aria-activedescendant, but floating ui is not setting it on first load when autoHighlight is true, so using the class instead
        expect(options[0]).not.toHaveClass(button({ active: true }).root);
      });
    });

    describe('defaultValue', () => {
      it('renders an initial value', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            defaultValue={MOCK_LABEL_VALUES[0]}
            options={MOCK_LABEL_VALUES}
          />,
        );

        const combobox = screen.getByRole('combobox');
        expect(combobox).toHaveTextContent(MOCK_LABEL_VALUES[0].label);

        const hiddenInput = screen.getByTestId('test-component__hidden-input');
        expect(hiddenInput).toHaveValue(String(MOCK_LABEL_VALUES[0].value));

        await userEvent.click(combobox);

        const selectedOption = await screen.findByRole('option', {
          selected: true,
          name: MOCK_LABEL_VALUES[0].label,
        });
        expect(selectedOption).toBeInTheDocument();
      });

      it('resolves a string defaultValue to the matching option', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            defaultValue={String(MOCK_LABEL_VALUES[2].value)}
            options={MOCK_LABEL_VALUES}
          />,
        );

        const combobox = screen.getByRole('combobox');
        expect(combobox).toHaveTextContent(MOCK_LABEL_VALUES[2].label);

        const hiddenInput = screen.getByTestId('test-component__hidden-input');
        expect(hiddenInput).toHaveValue(String(MOCK_LABEL_VALUES[2].value));

        await userEvent.click(combobox);

        const selectedOption = await screen.findByRole('option', {
          selected: true,
          name: MOCK_LABEL_VALUES[2].label,
        });
        expect(selectedOption).toBeInTheDocument();
      });
    });

    describe('initialOptions', () => {
      it('renders initial options when the query input is empty', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select an item"
            initialOptions={[
              { label: 'Frequently selected 1', value: 'freq-1' },
              { label: 'Frequently selected 2', value: 'freq-2' },
            ]}
            options={() => mockAsyncSearchLabelValues()}
            debounceThreshold={0}
          />,
        );

        const activator = screen.getByRole('button', {
          name: 'Select an item',
        });
        await userEvent.click(activator);

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });
        expect(combobox).toBeVisible();

        const options = await screen.findAllByRole('option');
        expect(options).toHaveLength(2);

        expect(options[0]).toHaveTextContent('Frequently selected 1');

        await userEvent.type(combobox, 'op');

        // The initial options should be replaced by the search results
        await waitFor(() => expect(options[0]).not.toBeInTheDocument());
      });
    });

    describe('minSearchLength', () => {
      it('shows "Type at least X characters to search" message when query is below threshold', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select an item"
            options={() => mockAsyncSearchLabelValues()}
            minSearchLength={3}
            debounceThreshold={0}
          />,
        );

        const activator = screen.getByRole('button', {
          name: 'Select an item',
        });
        await userEvent.click(activator);

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });

        // Type 1 character (below threshold)
        await userEvent.type(combobox, 'a');

        await waitFor(() => {
          expect(
            screen.getByText('Type at least 3 characters to search'),
          ).toBeInTheDocument();
        });

        // Type 2 characters (still below threshold)
        await userEvent.type(combobox, 'b');

        await waitFor(() => {
          expect(
            screen.getByText('Type at least 3 characters to search'),
          ).toBeInTheDocument();
        });

        // Type 3rd character (meets threshold)
        await userEvent.type(combobox, 'c');

        // The "Type at least" message should disappear once search is triggered
        await waitFor(() => {
          expect(
            screen.queryByText('Type at least 3 characters to search'),
          ).not.toBeInTheDocument();
        });
      });

      it('shows "No results found" when search is performed but returns empty results', async () => {
        const mockEmptySearch = vi.fn().mockResolvedValue([]);

        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select an item"
            options={mockEmptySearch}
            minSearchLength={2}
            debounceThreshold={0}
          />,
        );

        const activator = screen.getByRole('button', {
          name: 'Select an item',
        });
        await userEvent.click(activator);

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });

        // Type enough characters to trigger search
        await userEvent.type(combobox, 'xyz');

        // Wait for search to complete and show "No results found"
        await waitFor(() => {
          expect(screen.getByText('No results found')).toBeInTheDocument();
        });

        expect(mockEmptySearch).toHaveBeenCalledWith('xyz');
      });

      it('uses default minSearchLength of 1 when not specified', async () => {
        const mockSearch = vi
          .fn()
          .mockResolvedValue([{ label: 'Test Result', value: 'test' }]);

        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select an item"
            options={mockSearch}
            debounceThreshold={0}
          />,
        );

        const activator = screen.getByRole('button', {
          name: 'Select an item',
        });
        await userEvent.click(activator);

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });

        // Type 1 character (should trigger search with default minSearchLength=1)
        await userEvent.type(combobox, 'a');

        await waitFor(() => {
          expect(mockSearch).toHaveBeenCalledWith('a');
        });

        // Should not show "Type at least" message with default behavior
        expect(
          screen.queryByText(/Type at least.*characters to search/),
        ).not.toBeInTheDocument();
      });
    });

    describe('multiSelect', () => {
      it('renders a multi-select with the correct defaults', async () => {
        const onChange = vi.fn();

        render(
          <IressSelect
            options={MOCK_LABEL_VALUES}
            multiSelect
            data-testid="test-component"
            onChange={onChange}
          />,
        );

        const element = screen.getByTestId('test-component');
        expect(element).toHaveClass(classes.root!);

        const combobox = screen.getByRole('combobox');
        // For empty multiselect, the content is empty, not "Selected: None"
        expect(combobox).toBeInTheDocument();

        const popover = screen.getByTestId('test-component__content');
        expect(popover).not.toBeVisible();

        const hiddenInput = screen.getByTestId('test-component__hidden-input');
        expect(hiddenInput).toHaveValue('');

        await userEvent.click(combobox);
        expect(popover).toBeVisible();

        const options = await screen.findAllByRole('option');
        expect(options).toHaveLength(MOCK_LABEL_VALUES.length);

        await userEvent.click(options[0]);

        expect(onChange).toHaveBeenLastCalledWith(
          expect.objectContaining({
            target: { value: [MOCK_LABEL_VALUES[0].value] },
          }),
          [MOCK_LABEL_VALUES[0].value],
          [MOCK_LABEL_VALUES[0]],
        );
        expect(hiddenInput).toHaveValue(String(MOCK_LABEL_VALUES[0].value));

        // Check for the selected item as a tag - be more specific to avoid multiple matches
        const selectedTag = screen.getByRole('button', {
          name: `Delete ${MOCK_LABEL_VALUES[0].label}`,
        });
        expect(selectedTag).toBeInTheDocument();

        await userEvent.click((await screen.findAllByRole('option'))[1]);

        expect(popover).toBeVisible();

        expect(onChange).toHaveBeenLastCalledWith(
          expect.objectContaining({
            target: {
              value: [MOCK_LABEL_VALUES[0].value, MOCK_LABEL_VALUES[1].value],
            },
          }),
          [MOCK_LABEL_VALUES[0].value, MOCK_LABEL_VALUES[1].value],
          [MOCK_LABEL_VALUES[0], MOCK_LABEL_VALUES[1]],
        );
        expect(hiddenInput).toHaveValue(
          `${String(MOCK_LABEL_VALUES[0].value)},${String(MOCK_LABEL_VALUES[1].value)}`,
        );

        // Check for both selected items as tags - be more specific to avoid multiple matches
        const selectedTag1 = screen.getByRole('button', {
          name: `Delete ${MOCK_LABEL_VALUES[0].label}`,
        });
        const selectedTag2 = screen.getByRole('button', {
          name: `Delete ${MOCK_LABEL_VALUES[1].label}`,
        });
        expect(selectedTag1).toBeInTheDocument();
        expect(selectedTag2).toBeInTheDocument();
      });

      it('deletes a single item from a multi-select', async () => {
        const onChange = vi.fn();

        render(
          <IressSelect
            defaultValue={[MOCK_LABEL_VALUES[0], MOCK_LABEL_VALUES[1]]}
            options={MOCK_LABEL_VALUES}
            multiSelect
            data-testid="test-component"
            onChange={onChange}
          />,
        );

        const hiddenInput = screen.getByTestId('test-component__hidden-input');
        expect(hiddenInput).toHaveValue(
          `${String(MOCK_LABEL_VALUES[0].value)},${String(MOCK_LABEL_VALUES[1].value)}`,
        );

        const deleteOption1 = screen.getByRole('button', {
          name: `Delete ${MOCK_LABEL_VALUES[0].label}`,
        });
        expect(deleteOption1).toBeInTheDocument();

        await userEvent.click(deleteOption1);

        expect(onChange).toHaveBeenLastCalledWith(
          expect.objectContaining({
            target: { value: [MOCK_LABEL_VALUES[1].value] },
          }),
          [MOCK_LABEL_VALUES[1].value],
          [MOCK_LABEL_VALUES[1]],
        );
        expect(hiddenInput).toHaveValue(String(MOCK_LABEL_VALUES[1].value));
      });

      it('deletes all items from a multi-select', async () => {
        const onChange = vi.fn();
        const defaultValue = MOCK_LARGE_LABEL_VALUES_DATASET.slice(5);

        render(
          <IressSelect
            defaultValue={defaultValue}
            options={MOCK_LARGE_LABEL_VALUES_DATASET}
            multiSelect
            data-testid="test-component"
            onChange={onChange}
          />,
        );

        const hiddenInput = screen.getByTestId('test-component__hidden-input');
        expect(hiddenInput).toHaveValue(
          defaultValue.map((item) => item.value).join(','),
        );

        const actions = screen.getByRole('button', { name: 'Actions' });
        expect(actions).toBeInTheDocument();

        await userEvent.click(actions);

        const deleteAll = screen.getByRole('button', { name: 'Delete all' });
        expect(deleteAll).toBeInTheDocument();

        await userEvent.click(deleteAll);

        expect(onChange).toHaveBeenLastCalledWith(
          expect.objectContaining({
            target: { value: [] },
          }),
          [],
          [],
        );
        expect(hiddenInput).toHaveValue('');
      });
    });

    describe('options (async)', () => {
      it.each([false, true])(
        'keeps async results inside the dropdown with a provider container and multiSelect=%s',
        async (multiSelect) => {
          const portalRoot = render(
            <div data-testid="portal-root" />,
          ).getByTestId('portal-root');
          const onChange = vi.fn();

          render(
            <IressProvider
              popoverContainer={portalRoot}
              noDefaultFont
              noIconProvider
            >
              <IressSelect
                data-testid="test-component"
                placeholder="Select an item"
                options={async () => MOCK_LABEL_VALUES}
                debounceThreshold={0}
                matchActivatorWidth={false}
                multiSelect={multiSelect}
                onChange={onChange}
              />
            </IressProvider>,
          );

          const activator = multiSelect
            ? screen.getByRole('combobox')
            : screen.getByRole('button', { name: 'Select an item' });
          await userEvent.click(activator);
          const search = await screen.findByRole('combobox', {
            name: 'Search',
          });
          await userEvent.type(search, 'op');

          const option = await screen.findByRole('option', {
            name: 'Option 1',
          });
          const dropdown = screen.getByTestId('test-component__content');
          expect(portalRoot).toContainElement(dropdown);
          expect(dropdown).toContainElement(search);
          expect(dropdown).toContainElement(option);

          await userEvent.click(option);
          expect(onChange).toHaveBeenCalled();
          expect(
            screen.getByTestId('test-component__hidden-input'),
          ).toHaveValue('1');
        },
      );

      it('renders single select asynchronous options', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select an item"
            options={() => mockAsyncSearchLabelValues()}
            debounceThreshold={0}
          />,
        );

        // combobox is revealed later in async mode
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument();

        const activator = screen.getByRole('button', {
          name: 'Select an item',
        });
        await userEvent.click(activator);

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });
        expect(combobox).toBeVisible();

        await userEvent.type(combobox, 'op');

        const options = await screen.findAllByRole('option');
        expect(options).toHaveLength(5);

        await userEvent.keyboard('{ArrowDown}{Enter}');

        expect(activator).toHaveTextContent('Option 1');

        // TODO: this should be aria-selected, but it is being a bit flaky in tests, so using the class instead
        // await waitFor(() =>
        //   expect(options[0]).toHaveAttribute('aria-selected', 'true'),
        // );

        const hiddenInput = screen.getByTestId('test-component__hidden-input');
        expect(hiddenInput).toHaveValue('1');

        expect(combobox).not.toBeVisible();
        expect(combobox).toHaveValue('');
      });

      it('renders multi-select asynchronous options', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select item(s)"
            options={() => mockAsyncSearchLabelValues()}
            debounceThreshold={0}
            multiSelect
          />,
        );

        // For multiSelect, the combobox button is always present
        const activator = screen.getByRole('combobox');
        await userEvent.click(activator);

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });
        expect(combobox).toBeVisible();

        await userEvent.type(combobox, 'op');

        await waitFor(async () => {
          const optionsRound1 = await screen.findAllByRole('option');
          expect(optionsRound1).toHaveLength(6); // heading is an option as well... a11y things
        });

        expect(screen.getByText('Search results (5)')).toBeInTheDocument();

        await userEvent.keyboard('{ArrowDown}{Enter}');

        const optionsRound2 = await screen.findAllByRole('option');
        expect(optionsRound2).toHaveLength(7); // heading is an option as well... a11y things

        expect(screen.getByText('Selected (1)')).toBeInTheDocument();
        expect(
          screen.getByRole('button', { name: 'Delete Option 1' }),
        ).toBeInTheDocument();
        expect(optionsRound2[1]).toHaveAttribute('aria-selected', 'true');

        const hiddenInput = screen.getByTestId('test-component__hidden-input');
        expect(hiddenInput).toHaveValue('1');

        const clearButton = screen.getByRole('button', { name: 'Clear all' });
        await userEvent.click(clearButton);
        expect(hiddenInput).toHaveValue('');

        await userEvent.tab({ shift: true }); // tab away

        await waitFor(() => expect(combobox).not.toBeVisible());
        expect(combobox).toHaveValue('');
      });

      it('excludes already selected options from the search results count', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            options={() => mockAsyncSearchLabelValues()}
            debounceThreshold={0}
            defaultValue={[
              MOCK_LABEL_VALUES[0],
              MOCK_LABEL_VALUES[1],
              { label: 'Not in results', value: 'not-in-results' },
            ]}
            multiSelect
          />,
        );

        await userEvent.click(screen.getByRole('combobox'));
        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });
        await userEvent.type(combobox, 'op');

        expect(
          await screen.findByText('Search results (3)'),
        ).toBeInTheDocument();
        expect(screen.getByText('Selected (3)')).toBeInTheDocument();

        await userEvent.click(
          screen.getByRole('option', { name: 'Option 1', selected: true }),
        );

        expect(
          await screen.findByText('Search results (4)'),
        ).toBeInTheDocument();
        expect(screen.getByText('Selected (2)')).toBeInTheDocument();
      });

      it('does not render the search results heading when all results are selected', async () => {
        const optionsPromise = Promise.resolve(MOCK_LABEL_VALUES);
        const options = vi.fn(() => optionsPromise);

        render(
          <IressSelect
            data-testid="test-component"
            options={options}
            debounceThreshold={0}
            defaultValue={MOCK_LABEL_VALUES}
            multiSelect
          />,
        );

        await userEvent.click(screen.getByRole('combobox'));
        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });
        await userEvent.type(combobox, 'op');

        await waitFor(() => expect(options).toHaveBeenCalled());
        await act(async () => {
          await optionsPromise;
        });

        expect(screen.getByText('Selected (5)')).toBeInTheDocument();
        expect(screen.queryByText(/Search results/)).not.toBeInTheDocument();
      });

      it('allows the clear all to be navigated via keyboard', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select item(s)"
            options={() => mockAsyncSearchLabelValues()}
            debounceThreshold={0}
            multiSelect
          />,
        );

        // focus activator and open popover
        await userEvent.tab();
        await userEvent.keyboard('{Enter}');

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });
        await waitFor(() => expect(combobox).toHaveFocus());

        await userEvent.keyboard('op');

        await waitFor(async () => {
          const optionsRound1 = await screen.findAllByRole('option');
          expect(optionsRound1).toHaveLength(6); // heading is an option as well... a11y things
        });

        expect(screen.getByText('Search results (5)')).toBeInTheDocument();

        // WAF-854 change: After typing, focus is now on search results, not the heading
        // So we don't need to press ArrowDown first to navigate to an option
        await userEvent.keyboard('{Enter}'); // select first search result directly

        const optionsRound2 = await screen.findAllByRole('option');
        expect(optionsRound2).toHaveLength(7); // heading is an option as well... a11y things

        // clear button should be visible after selecting an item
        const clearButton = screen.getByRole('button', { name: 'Clear all' });
        expect(clearButton).toBeInTheDocument();

        // Get the selected option
        const selectedOption = screen.getByRole('option', { selected: true });

        // We need to navigate to the heading section first
        // Because our focus now starts in search results instead of selected items
        await userEvent.keyboard('{ArrowUp}{ArrowUp}'); // navigate to clear all button

        // expect the clear all button to have virtual focus
        expect(combobox).toHaveAttribute(
          'aria-activedescendant',
          clearButton.id,
        );

        await userEvent.keyboard('{Enter}'); // clear all

        // clear button should no longer be visible, and the selected option should no longer be available
        expect(clearButton).not.toBeInTheDocument();
        expect(selectedOption).not.toBeInTheDocument();
      });

      it('renders an alert when options throw an error', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select item(s)"
            options={() => Promise.reject(new Error())}
            debounceThreshold={0}
            multiSelect
          />,
        );

        // focus activator and open popover
        await userEvent.tab();
        await userEvent.keyboard('{Enter}');

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });
        await waitFor(() => expect(combobox).toHaveFocus());

        await userEvent.keyboard('op');

        const error = await screen.findByText(
          'An unknown error occurred. Please contact support if the error persists.',
        );

        expect(error).toBeInTheDocument();
      });

      it('renders a custom error message', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select item(s)"
            options={() => Promise.reject(new Error('Custom error message'))}
            debounceThreshold={0}
            multiSelect
          />,
        );

        // focus activator and open popover
        await userEvent.tab();
        await userEvent.keyboard('{Enter}');

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });
        await waitFor(() => expect(combobox).toHaveFocus());

        await userEvent.keyboard('op');

        const error = await screen.findByText('Custom error message');

        expect(error).toBeInTheDocument();
      });

      it('renders a custom errorText node when options throw an error', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select item(s)"
            options={() => Promise.reject(new Error())}
            debounceThreshold={0}
            errorText={<span>Custom error override</span>}
            multiSelect
          />,
        );

        // focus activator and open popover
        await userEvent.tab();
        await userEvent.keyboard('{Enter}');

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });
        await waitFor(() => expect(combobox).toHaveFocus());

        await userEvent.keyboard('op');

        const error = await screen.findByText('Custom error override');
        expect(error).toBeInTheDocument();

        expect(
          screen.queryByText(
            'An unknown error occurred. Please contact support if the error persists.',
          ),
        ).not.toBeInTheDocument();
      });

      it('renders a custom errorText render function when options throw an error', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select item(s)"
            options={() => Promise.reject(new Error('Something went wrong'))}
            debounceThreshold={0}
            errorText={(err) => <span>Render fn error: {String(err)}</span>}
            multiSelect
          />,
        );

        // focus activator and open popover
        await userEvent.tab();
        await userEvent.keyboard('{Enter}');

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });
        await waitFor(() => expect(combobox).toHaveFocus());

        await userEvent.keyboard('op');

        await waitFor(() => {
          expect(
            screen.getByText('Render fn error: Something went wrong'),
          ).toBeInTheDocument();
        });
      });
    });

    describe('name', () => {
      it('sets the name of the hidden input', () => {
        render(
          <IressSelect
            data-testid="test-component"
            name="test-name"
            options={MOCK_LABEL_VALUES}
          />,
        );

        const hiddenInput = screen.getByTestId('test-component__hidden-input');
        expect(hiddenInput).toHaveAttribute('name', 'test-name');
      });
    });

    describe('placeholder', () => {
      it('renders a placeholder', () => {
        render(
          <IressSelect
            placeholder="Select an item"
            options={MOCK_LABEL_VALUES}
          />,
        );

        const combobox = screen.getByRole('combobox');
        expect(combobox).toHaveTextContent('Select an item');
      });
    });

    describe('readOnly', () => {
      it('renders a hidden input with the correct value', () => {
        const screen = render(
          <IressSelect
            defaultValue={MOCK_LABEL_VALUES[0]}
            options={MOCK_LABEL_VALUES}
            readOnly
          />,
        );
        const input = screen.container.querySelector(
          `input[value="${MOCK_LABEL_VALUES[0].value}"]`,
        );

        expect(
          screen.getByText(MOCK_LABEL_VALUES[0].label),
        ).toBeInTheDocument();
        expect(input).toBeInTheDocument();
      });

      it('supports readOnly="locked"', () => {
        const screen = render(
          <IressSelect
            defaultValue={MOCK_LABEL_VALUES[0]}
            options={MOCK_LABEL_VALUES}
            readOnly="locked"
          />,
        );
        const input = screen.container.querySelector(
          `input[value="${MOCK_LABEL_VALUES[0].value}"]`,
        );

        expect(
          screen.getByText(MOCK_LABEL_VALUES[0].label),
        ).toBeInTheDocument();
        expect(input).toBeInTheDocument();
      });
    });

    describe('renderHiddenInput', () => {
      it('renders a completely custom hidden input', () => {
        render(
          <IressSelect
            data-testid="test-component"
            renderHiddenInput={({ getValuesString }) => (
              <input
                data-testid="custom-hidden-input"
                defaultValue={getValuesString()}
              />
            )}
            options={MOCK_LABEL_VALUES}
            defaultValue={MOCK_LABEL_VALUES[0]}
          />,
        );

        const hiddenInput = screen.getByTestId('custom-hidden-input');
        expect(hiddenInput).toHaveValue(String(MOCK_LABEL_VALUES[0].value));

        expect(
          screen.queryByTestId('test-component__hidden-input'),
        ).not.toBeInTheDocument();
      });
    });

    describe('renderLabel', () => {
      it('renders a completely custom label', async () => {
        const onDeactivated = vi.fn();

        render(
          <IressSelect
            onDeactivated={onDeactivated}
            renderLabel={({ close, value }) => (
              <>
                <strong>Custom selected: {toArray(value)[0]?.label}</strong>
                <button type="button" onClick={close}>
                  close from label
                </button>
              </>
            )}
            options={MOCK_LABEL_VALUES}
            defaultValue={MOCK_LABEL_VALUES[0]}
          />,
        );

        const customLabel = screen.getByText(
          `Custom selected: ${MOCK_LABEL_VALUES[0].label}`,
        );
        expect(customLabel).toBeInTheDocument();

        expect(screen.queryByRole('combobox')).not.toBeInTheDocument();

        const closeButton = screen.getByRole('button', {
          name: 'close from label',
        });
        await userEvent.click(closeButton);

        expect(onDeactivated).toHaveBeenCalled();
      });
    });

    describe('renderOptions', () => {
      it('renders a completely custom options', async () => {
        render(
          <IressSelect
            renderOptions={({ results }) => (
              <strong>Options available to you: {results.length}</strong>
            )}
            options={MOCK_LABEL_VALUES}
          />,
        );

        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);

        const customOptions = screen.getByText(
          `Options available to you: ${MOCK_LABEL_VALUES.length}`,
        );
        expect(customOptions).toBeInTheDocument();

        expect(screen.queryByRole('option')).not.toBeInTheDocument();
      });
    });

    describe('value', () => {
      it('renders a value value', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            options={MOCK_LABEL_VALUES}
            value={MOCK_LABEL_VALUES[0]}
          />,
        );

        const combobox = screen.getByRole('combobox');
        expect(combobox).toHaveTextContent(MOCK_LABEL_VALUES[0].label);

        const hiddenInput = screen.getByTestId('test-component__hidden-input');
        expect(hiddenInput).toHaveValue(String(MOCK_LABEL_VALUES[0].value));

        await userEvent.click(combobox);

        const selectedOption = await screen.findByRole('option', {
          selected: true,
          name: MOCK_LABEL_VALUES[0].label,
        });
        expect(selectedOption).toBeInTheDocument();
      });

      it('resolves a string value to the matching option', async () => {
        render(
          <IressSelect
            data-testid="test-component"
            options={MOCK_LABEL_VALUES}
            value={String(MOCK_LABEL_VALUES[1].value)}
          />,
        );

        const combobox = screen.getByRole('combobox');
        expect(combobox).toHaveTextContent(MOCK_LABEL_VALUES[1].label);

        const hiddenInput = screen.getByTestId('test-component__hidden-input');
        expect(hiddenInput).toHaveValue(String(MOCK_LABEL_VALUES[1].value));

        await userEvent.click(combobox);

        const selectedOption = await screen.findByRole('option', {
          selected: true,
          name: MOCK_LABEL_VALUES[1].label,
        });
        expect(selectedOption).toBeInTheDocument();
      });

      it('resolves a string array value to the matching options in multiSelect', async () => {
        const values = [
          String(MOCK_LABEL_VALUES[0].value),
          String(MOCK_LABEL_VALUES[1].value),
        ];

        render(
          <IressSelect
            data-testid="test-component"
            options={MOCK_LABEL_VALUES}
            multiSelect
            value={values}
          />,
        );

        const hiddenInput = screen.getByTestId('test-component__hidden-input');
        expect(hiddenInput).toHaveValue(
          `${String(MOCK_LABEL_VALUES[0].value)},${String(MOCK_LABEL_VALUES[1].value)}`,
        );

        const tag1 = screen.getByRole('button', {
          name: `Delete ${MOCK_LABEL_VALUES[0].label}`,
        });
        const tag2 = screen.getByRole('button', {
          name: `Delete ${MOCK_LABEL_VALUES[1].label}`,
        });
        expect(tag1).toBeInTheDocument();
        expect(tag2).toBeInTheDocument();
      });

      it('resolves a string value to a matching option inside a group', async () => {
        const groupedOptions = [
          {
            label: 'Fruits',
            children: [
              { label: 'Apple', value: 'apple' },
              { label: 'Banana', value: 'banana' },
            ],
          },
          {
            label: 'Vegetables',
            children: [
              { label: 'Carrot', value: 'carrot' },
              { label: 'Broccoli', value: 'broccoli' },
            ],
          },
        ];

        render(
          <IressSelect
            data-testid="test-component"
            options={groupedOptions}
            value="carrot"
          />,
        );

        const combobox = screen.getByRole('combobox');
        expect(combobox).toHaveTextContent('Carrot');

        const hiddenInput = screen.getByTestId('test-component__hidden-input');
        expect(hiddenInput).toHaveValue('carrot');
      });
    });

    describe('header', () => {
      it('renders header when provided', async () => {
        render(
          <IressSelect
            options={MOCK_LABEL_VALUES}
            header={<div data-testid="custom-header">Header Content</div>}
          />,
        );

        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);

        const header = screen.getByTestId('custom-header');
        expect(header).toBeInTheDocument();
        expect(header).toHaveTextContent('Header Content');
      });

      it('does not render header when not provided', async () => {
        render(<IressSelect options={MOCK_LABEL_VALUES} />);

        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);

        expect(screen.queryByTestId('custom-header')).not.toBeInTheDocument();
      });
    });

    describe('footer', () => {
      it('renders footer when provided', async () => {
        render(
          <IressSelect
            options={MOCK_LABEL_VALUES}
            footer={<div data-testid="custom-footer">Footer Content</div>}
          />,
        );

        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);

        const footer = screen.getByTestId('custom-footer');
        expect(footer).toBeInTheDocument();
        expect(footer).toHaveTextContent('Footer Content');
      });

      it('does not render footer when not provided', async () => {
        render(<IressSelect options={MOCK_LABEL_VALUES} />);

        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);

        expect(screen.queryByTestId('custom-footer')).not.toBeInTheDocument();
      });

      it('renders both header and footer together', async () => {
        render(
          <IressSelect
            options={MOCK_LABEL_VALUES}
            header={<div data-testid="header">Header</div>}
            footer={<div data-testid="footer">Footer</div>}
          />,
        );

        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);

        expect(screen.getByTestId('header')).toBeInTheDocument();
        expect(screen.getByTestId('footer')).toBeInTheDocument();
      });
    });

    describe('header', () => {
      it('renders header when provided', async () => {
        render(
          <IressSelect
            options={MOCK_LABEL_VALUES}
            header={<div data-testid="custom-header">Header Content</div>}
          />,
        );

        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);

        const header = screen.getByTestId('custom-header');
        expect(header).toBeInTheDocument();
        expect(header).toHaveTextContent('Header Content');
      });

      it('does not render header when not provided', async () => {
        render(<IressSelect options={MOCK_LABEL_VALUES} />);

        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);

        expect(screen.queryByTestId('custom-header')).not.toBeInTheDocument();
      });
    });

    describe('onBlur', () => {
      it('calls onBlur when focus leaves the component and popover is closed', async () => {
        const onBlur = vi.fn();
        render(
          <>
            <IressSelect
              data-testid="test-component"
              options={MOCK_LABEL_VALUES}
              onBlur={onBlur}
            />
            <button>Outside Button</button>
          </>,
        );

        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);

        // Click outside to trigger blur
        const outsideButton = screen.getByRole('button', {
          name: 'Outside Button',
        });
        await userEvent.click(outsideButton);
        expect(onBlur).toHaveBeenCalledTimes(1);
      });

      it('does not call onBlur when no onBlur prop is provided', async () => {
        render(
          <>
            <IressSelect
              data-testid="test-component"
              options={MOCK_LABEL_VALUES}
            />
            <button>Outside Button</button>
          </>,
        );

        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);

        // Close the popover
        await userEvent.keyboard('{Escape}');

        // Click outside - should not throw any errors
        const outsideButton = screen.getByRole('button', {
          name: 'Outside Button',
        });
        await userEvent.click(outsideButton);

        // Add assertion to verify no errors occurred
        expect(outsideButton).toBeInTheDocument();
      });

      it('does not call onBlur when popover is open', async () => {
        const onBlur = vi.fn();
        render(
          <>
            <IressSelect
              data-testid="test-component"
              options={MOCK_LABEL_VALUES}
              onBlur={onBlur}
            />
            <button>Outside Button</button>
          </>,
        );

        // Open the popover
        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);

        // Wait for popover to be fully open
        await waitFor(() => {
          expect(screen.getByRole('listbox')).toBeVisible();
        });

        expect(onBlur).not.toHaveBeenCalled();

        // Try to blur while popover is open
        const outsideButton = screen.getByRole('button', {
          name: 'Outside Button',
        });
        await userEvent.click(outsideButton);
        expect(onBlur).toHaveBeenCalled();
      });

      it('does not call onBlur when focus moves within the component', async () => {
        const onBlur = vi.fn();
        render(
          <IressSelect
            data-testid="test-component"
            options={MOCK_LABEL_VALUES}
            onBlur={onBlur}
          />,
        );

        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);

        // Click an option in the dropdown
        const option = screen.getByText(MOCK_LABEL_VALUES[0].label);
        await userEvent.click(option);

        expect(onBlur).not.toHaveBeenCalled();
      });
    });

    describe('searchInputProps', () => {
      it('applies supported passive props to the async search input without changing selection behaviour', async () => {
        const onChange = vi.fn();
        const asyncOptions = vi
          .fn()
          .mockImplementation(async (query: string) =>
            query ? [{ label: query, value: query }] : [],
          );

        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select an item"
            options={asyncOptions}
            searchInputProps={{
              className: 'custom-search-input',
              'data-testid': 'custom-search-input',
              inputMode: 'search',
              maxLength: 3,
              minLength: 2,
              pattern: '[a-z]+',
              spellCheck: true,
            }}
            debounceThreshold={0}
            onChange={onChange}
          />,
        );

        const activator = screen.getByRole('button', {
          name: 'Select an item',
        });
        await userEvent.click(activator);

        await screen.findByRole('combobox', {
          name: 'Search',
        });
        const searchInput = screen.getByTestId('custom-search-input');
        const combobox = screen.getByTestId('custom-search-input__input');

        expect(searchInput).toHaveClass('custom-search-input');
        expect(combobox).toHaveAttribute('inputmode', 'search');
        expect(combobox).toHaveAttribute('maxlength', '3');
        expect(combobox).toHaveAttribute('minlength', '2');
        expect(combobox).toHaveAttribute('pattern', '[a-z]+');
        expect(combobox).toHaveAttribute('spellcheck', 'true');

        await userEvent.type(combobox, 'abcd');

        expect(combobox).toHaveValue('abc');
        expect(asyncOptions).not.toHaveBeenCalledWith('abcd');

        const option = await screen.findByRole('option', {
          name: 'abc',
        });
        await userEvent.click(option);

        expect(onChange).toHaveBeenCalledWith(
          expect.objectContaining({
            target: { value: 'abc' },
          }),
          'abc',
          expect.objectContaining({
            label: 'abc',
            value: 'abc',
          }),
        );
        expect(screen.getByTestId('test-component__hidden-input')).toHaveValue(
          'abc',
        );
      });

      it('ignores blocked runtime props so built-in async combobox behaviour still wins', async () => {
        const onChange = vi.fn();
        const blockedOnChange = vi.fn();
        const asyncOptions = vi
          .fn()
          .mockImplementation(async (query: string) =>
            query ? [{ label: query, value: query }] : [],
          );
        const unsafeSearchInputProps = {
          'aria-label': 'Injected label',
          disabled: true,
          onChange: blockedOnChange,
          placeholder: 'Injected placeholder',
          readOnly: true,
          value: 'blocked value',
        } as unknown as NonNullable<IressSelectProps['searchInputProps']>;

        render(
          <IressSelect
            data-testid="test-component"
            placeholder="Select an item"
            options={asyncOptions}
            searchInputProps={unsafeSearchInputProps}
            debounceThreshold={0}
            onChange={onChange}
          />,
        );

        const activator = screen.getByRole('button', {
          name: 'Select an item',
        });
        await userEvent.click(activator);

        const combobox = await screen.findByRole('combobox', {
          name: 'Search',
        });

        expect(combobox).toHaveAccessibleName('Search');
        expect(combobox).toHaveAttribute('placeholder', 'Search and select');
        expect(combobox).toHaveValue('');
        expect(combobox).not.toBeDisabled();
        expect(combobox).not.toHaveAttribute('readonly');

        await userEvent.type(combobox, 'ab');

        expect(blockedOnChange).not.toHaveBeenCalled();
        expect(combobox).toHaveValue('ab');

        await waitFor(() => {
          expect(asyncOptions).toHaveBeenCalledWith('ab');
        });

        const option = await screen.findByRole('option', {
          name: 'ab',
        });
        await userEvent.click(option);

        expect(onChange).toHaveBeenCalledWith(
          expect.objectContaining({
            target: { value: 'ab' },
          }),
          'ab',
          expect.objectContaining({
            label: 'ab',
            value: 'ab',
          }),
        );
        expect(screen.getByTestId('test-component__hidden-input')).toHaveValue(
          'ab',
        );
      });
    });
  });

  describe('accessibility', () => {
    it('should not have basic accessibility issues', async () => {
      const { container } = render(
        <>
          <IressLabel htmlFor="select">Label</IressLabel>
          <IressSelect id="select" options={MOCK_LABEL_VALUES} />
        </>,
      );

      // TODO: act warning only shows when running in parallel with other tests. not sure why.
      // Floating UI flushing: https://floating-ui.com/docs/react#testing
      await act(async () => {});

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('ref methods', () => {
    it('exposes imperative handle methods', () => {
      const refObject = createRef<SelectRef>();

      render(
        <IressSelect
          ref={refObject}
          options={MOCK_LABEL_VALUES}
          data-testid="test-component"
        />,
      );

      // Test that the ref object has the expected methods
      expect(refObject.current).toBeDefined();
      expect(typeof refObject.current?.focus).toBe('function');
      expect(typeof refObject.current?.blur).toBe('function');
      expect(refObject.current?.input).toBeDefined();
    });

    it('focus and blur methods work correctly', () => {
      const refObject = createRef<SelectRef>();

      render(
        <IressSelect
          ref={refObject}
          options={MOCK_LABEL_VALUES}
          data-testid="test-component"
        />,
      );

      // Test that focus and blur methods can be called without error
      expect(() => {
        refObject.current?.focus();
      }).not.toThrow();

      expect(() => {
        refObject.current?.blur();
      }).not.toThrow();
    });

    it('input reference points to hidden input element', () => {
      const refObject = createRef<SelectRef>();

      render(
        <IressSelect
          ref={refObject}
          options={MOCK_LABEL_VALUES}
          data-testid="test-component"
        />,
      );

      const hiddenInput = screen.getByTestId('test-component__hidden-input');

      // Input should reference the hidden input element
      expect(refObject.current?.input).toBe(hiddenInput);
    });
  });

  describe('width', () => {
    it('applies correct width styling for fixed width variants', () => {
      const widthVariants = ['2', '4', '6', '8', '10', '12', '16'] as const;

      widthVariants.forEach((width) => {
        const { unmount } = render(
          <IressSelect
            data-testid={`test-component-${width}`}
            options={MOCK_LABEL_VALUES}
            width={width}
            placeholder={`Width ${width}`}
          />,
        );

        const element = screen.getByTestId(`test-component-${width}`);
        const classes = select({ width });

        expect(element).toHaveClass(classes.root!);

        unmount();
      });
    });

    it('applies correct width styling for percentage width variants', () => {
      const percentageVariants = ['25%', '50%', '75%', '100%'] as const;

      percentageVariants.forEach((width) => {
        const { unmount } = render(
          <IressSelect
            data-testid={`test-component-${width}`}
            options={MOCK_LABEL_VALUES}
            width={width}
            placeholder={`Width ${width}`}
          />,
        );

        const element = screen.getByTestId(`test-component-${width}`);
        const classes = select({ width });

        expect(element).toHaveClass(classes.root!);

        unmount();
      });
    });

    it('works with multiSelect and width', async () => {
      render(
        <IressSelect
          data-testid="test-component"
          options={MOCK_LABEL_VALUES}
          width="6"
          multiSelect
          placeholder="Multi-select Width 6"
        />,
      );

      const element = screen.getByTestId('test-component');
      const classes = select({ width: '6' });

      expect(element).toHaveClass(classes.root!);

      // Verify it still functions as a multi-select
      const activator = screen.getByRole('combobox');
      await userEvent.click(activator);

      const options = await screen.findAllByRole('option');
      expect(options.length).toBeGreaterThan(0);

      // Select first option
      await userEvent.click(options[0]);

      // Verify the selected item appears as a tag (within the tag component)
      const selectedTag = screen.getByRole('button', {
        name: `Delete ${MOCK_LABEL_VALUES[0].label}`,
      });
      expect(selectedTag).toBeInTheDocument();
    });

    it('works without width prop (uses default styling)', () => {
      render(
        <IressSelect
          data-testid="test-component"
          options={MOCK_LABEL_VALUES}
          placeholder="Default width"
        />,
      );

      const element = screen.getByTestId('test-component');
      const classes = select();
      expect(element).toHaveClass(classes.root!);
    });
  });

  describe('matchActivatorWidth', () => {
    // Mock getBoundingClientRect for width measurement
    const mockRect = {
      width: 250,
      height: 40,
      top: 0,
      left: 0,
      bottom: 40,
      right: 250,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    };

    beforeEach(() => {
      // Mock getBoundingClientRect
      Element.prototype.getBoundingClientRect = vi.fn(() => mockRect);
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('applies matchActivatorWidth styles by default (matchActivatorWidth: true)', async () => {
      render(
        <IressSelect
          data-testid="test-component"
          options={MOCK_LABEL_VALUES}
          matchActivatorWidth={true}
        />,
      );

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      const popoverContent = screen.getByTestId('test-component__content');

      // When matchActivatorWidth is true, dropdown should be constrained to match activator width
      expect(popoverContent).toHaveStyle('min-width: 250px');
      // And should NOT have the extending class
      expect(popoverContent).not.toHaveClass('max-w_[none]');
    });

    it('does not apply activator width styles when matchActivatorWidth is false', async () => {
      render(
        <IressSelect
          data-testid="test-component"
          options={MOCK_LABEL_VALUES}
          matchActivatorWidth={false}
        />,
      );

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      const popoverContent = screen.getByTestId('test-component__content');

      // When matchActivatorWidth is false, verify that no inline minWidth is set by FloatingUI
      expect(popoverContent.style.minWidth).toBe('');

      // And verify that our CSS allows extending by checking for the max-width: none class
      expect(popoverContent).toHaveClass('max-w_[none]');
    });

    it('defaults to matchActivatorWidth: true when prop is not provided', async () => {
      render(
        <IressSelect
          data-testid="test-component"
          options={MOCK_LABEL_VALUES}
        />,
      );

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      const popoverContent = screen.getByTestId('test-component__content');

      // By default matchActivatorWidth is true, so dropdown should be constrained to activator width
      expect(popoverContent).toHaveStyle('min-width: 250px');
      // And should NOT have the extending class
      expect(popoverContent).not.toHaveClass('max-w_[none]');
    });

    it('works with multiSelect and matchActivatorWidth', async () => {
      render(
        <IressSelect
          data-testid="test-component"
          options={MOCK_LABEL_VALUES}
          multiSelect
          matchActivatorWidth={true}
        />,
      );

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      const popoverContent = screen.getByTestId('test-component__content');

      // When matchActivatorWidth is true, dropdown should be constrained even with multiSelect
      expect(popoverContent).toHaveStyle('min-width: 250px');
      // And should NOT have the extending class
      expect(popoverContent).not.toHaveClass('max-w_[none]');

      // Verify it still functions as a multi-select
      const options = await screen.findAllByRole('option');
      expect(options.length).toBeGreaterThan(0);
    });

    it('correctly applies width constraints when matchActivatorWidth is true', async () => {
      render(
        <IressSelect
          data-testid="test-component"
          options={MOCK_LABEL_VALUES}
          matchActivatorWidth={true}
        />,
      );

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      const popoverContent = screen.getByTestId('test-component__content');

      // When matchActivatorWidth is true, dropdown should be constrained to activator width
      expect(popoverContent).toHaveStyle('min-width: 250px');
      // And should NOT have the extending class
      expect(popoverContent).not.toHaveClass('max-w_[none]');
    });

    it('correctly removes width constraints when matchActivatorWidth is false', async () => {
      render(
        <IressSelect
          data-testid="test-component"
          options={MOCK_LABEL_VALUES}
          matchActivatorWidth={false}
        />,
      );

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      const popoverContent = screen.getByTestId('test-component__content');

      // When matchActivatorWidth is false, verify that no inline minWidth is set by FloatingUI
      expect(popoverContent.style.minWidth).toBe('');

      // And verify that our CSS allows extending by checking for the max-width: none class
      expect(popoverContent).toHaveClass('max-w_[none]');
    });
  });

  describe('meta highlighting functionality', () => {
    it('highlights query text in both label and meta when searching', async () => {
      const optionsWithMeta = [
        { label: 'Test option 1', value: '1', meta: 'Test description' },
        { label: 'Search result', value: '2', meta: 'Contains search term' },
        { label: 'Another option', value: '3', meta: 'Different content' },
      ];

      render(
        <IressSelect
          data-testid="test-component"
          placeholder="Select an item"
          options={() => Promise.resolve(optionsWithMeta)}
          debounceThreshold={0}
        />,
      );

      const activator = screen.getByRole('button', {
        name: 'Select an item',
      });
      await userEvent.click(activator);

      const combobox = await screen.findByRole('combobox', {
        name: 'Search',
      });

      // Type search query
      await userEvent.type(combobox, 'test');

      // Wait for options to appear
      const options = await screen.findAllByRole('option');

      // Should find options that contain "test" in label or meta
      expect(options.length).toBeGreaterThan(0);

      // Check that the label highlighting is working
      const highlightedLabels = await screen.findAllByText(/test/i, {
        selector: 'b',
      });
      expect(highlightedLabels.length).toBeGreaterThan(0);

      // Verify both label and meta can be highlighted
      // The first option has "Test" in both label and meta
      const firstOption = options.find((option) =>
        option.textContent?.includes('Test option 1'),
      );
      expect(firstOption).toBeInTheDocument();

      if (firstOption) {
        // Check that highlighting appears in both label and meta within this option
        const boldElements = firstOption.querySelectorAll('b');
        expect(boldElements.length).toBeGreaterThan(0);
      }
    });

    it('handles meta that is not a string (ReactNode)', async () => {
      const optionsWithReactNodeMeta = [
        {
          label: 'Option with React meta',
          value: '1',
          meta: <span data-testid="react-meta">React Element Meta</span>,
        },
        {
          label: 'Regular option',
          value: '2',
          meta: 'Regular option meta',
        },
      ];

      render(
        <IressSelect
          data-testid="test-component"
          placeholder="Select an item"
          options={() => Promise.resolve(optionsWithReactNodeMeta)}
          debounceThreshold={0}
        />,
      );

      const activator = screen.getByRole('button', {
        name: 'Select an item',
      });
      await userEvent.click(activator);

      const combobox = await screen.findByRole('combobox', {
        name: 'Search',
      });

      // Type search query that appears in label
      await userEvent.type(combobox, 'option');

      // Wait for options to appear
      await screen.findAllByRole('option');

      // ReactNode meta should still be rendered correctly
      const reactMeta = screen.getByTestId('react-meta');
      expect(reactMeta).toBeInTheDocument();
      expect(reactMeta).toHaveTextContent('React Element Meta');

      // Check that we can find an option where meta is highlighted
      const highlightedText = await screen.findAllByText('option', {
        selector: 'b',
      });
      expect(highlightedText).toHaveLength(2);
      expect(highlightedText[1].parentElement).toHaveTextContent(
        'Regular option meta',
      );
    });
  });

  describe('custom renderOptions onChange behavior', () => {
    it('triggers onChange callback when using custom renderOptions with handleMenuChange', async () => {
      const onChange = vi.fn();
      const customRenderOptions: IressSelectProps['renderOptions'] = ({
        results,
        handleMenuChange,
        value,
      }) => {
        return (
          <IressSelectMenu
            items={results}
            // Use handleMenuChange to ensure onChange is triggered
            onChange={handleMenuChange}
            selected={value}
          />
        );
      };

      render(
        <IressSelect
          data-testid="test-component"
          options={MOCK_LABEL_VALUES}
          renderOptions={customRenderOptions}
          onChange={onChange}
        />,
      );

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      const options = await screen.findAllByRole('option');
      await userEvent.click(options[0]);

      // Verify onChange was called with the correct value
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          target: { value: MOCK_LABEL_VALUES[0].value },
        }),
        MOCK_LABEL_VALUES[0].value,
        MOCK_LABEL_VALUES[0],
      );
    });

    it('triggers onChange callback in multiSelect mode with custom renderOptions', async () => {
      const onChange = vi.fn();
      const customRenderOptions: IressSelectProps<true>['renderOptions'] = ({
        results,
        handleMenuChange,
        value,
      }) => {
        return (
          <IressSelectMenu
            items={results}
            multiSelect
            // Use handleMenuChange to ensure onChange is triggered
            onChange={handleMenuChange}
            selected={value}
          />
        );
      };

      render(
        <IressSelect
          data-testid="test-component"
          options={MOCK_LABEL_VALUES}
          renderOptions={customRenderOptions}
          onChange={onChange}
          multiSelect
        />,
      );

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      const options = await screen.findAllByRole('option');
      await userEvent.click(options[0]);

      // Verify onChange was called with array of selected values
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          target: { value: [MOCK_LABEL_VALUES[0].value] },
        }),
        [MOCK_LABEL_VALUES[0].value],
        [MOCK_LABEL_VALUES[0]],
      );

      // Select another option. Re-query options to avoid using potentially stale DOM nodes.
      const updatedOptions = await screen.findAllByRole('option');
      await userEvent.click(updatedOptions[1]);

      // Verify onChange was called again with both values
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          target: {
            value: [MOCK_LABEL_VALUES[0].value, MOCK_LABEL_VALUES[1].value],
          },
        }),
        [MOCK_LABEL_VALUES[0].value, MOCK_LABEL_VALUES[1].value],
        [MOCK_LABEL_VALUES[0], MOCK_LABEL_VALUES[1]],
      );
    });

    it('does not trigger onChange when using setValue directly (documented behavior)', async () => {
      const onChange = vi.fn();
      const customRenderOptions: IressSelectProps['renderOptions'] = ({
        results,
        setValue,
        value,
      }) => {
        return (
          <IressSelectMenu
            items={results}
            // Using setValue directly intentionally bypasses the Select onChange callback;
            // use handleMenuChange instead when you need onChange to be triggered.
            onChange={setValue}
            selected={value}
          />
        );
      };

      render(
        <IressSelect
          data-testid="test-component"
          options={MOCK_LABEL_VALUES}
          renderOptions={customRenderOptions}
          onChange={onChange}
        />,
      );

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      const options = await screen.findAllByRole('option');
      await userEvent.click(options[0]);

      // This demonstrates the documented behavior: onChange is NOT called when using setValue directly.
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('form submission', () => {
    it('includes the selected value in IressForm submit data', async () => {
      const onSubmit = vi.fn();

      render(
        <IressForm onSubmit={onSubmit}>
          <IressFormField
            label="Gender"
            name="gender"
            render={(controlledProps) => (
              <IressSelect
                {...controlledProps}
                data-testid="test-select"
                options={[
                  { label: 'Male', value: 'male' },
                  { label: 'Female', value: 'female' },
                ]}
              />
            )}
          />
          <IressButton type="submit">Submit</IressButton>
        </IressForm>,
      );

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      const option = await screen.findByRole('option', { name: 'Male' });
      await userEvent.click(option);

      const submit = screen.getByRole('button', { name: 'Submit' });
      await userEvent.click(submit);

      expect(onSubmit).toHaveBeenCalledWith({ gender: 'male' });
    });

    it('includes the selected value in native form submit data (FormData)', async () => {
      let submittedFormData: FormData | null = null;

      const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        submittedFormData = new FormData(e.currentTarget);
      };

      render(
        <form onSubmit={handleSubmit}>
          <IressSelect
            name="gender"
            data-testid="test-select"
            options={[
              { label: 'Male', value: 'male' },
              { label: 'Female', value: 'female' },
            ]}
          />
          <button type="submit">Submit</button>
        </form>,
      );

      const combobox = screen.getByRole('combobox');
      await userEvent.click(combobox);

      const option = await screen.findByRole('option', { name: 'Male' });
      await userEvent.click(option);

      const submit = screen.getByRole('button', { name: 'Submit' });
      await userEvent.click(submit);

      expect(submittedFormData!.get('gender')).toBe('male');
    });

    it('includes the readOnly value in native form submit data (FormData)', async () => {
      let submittedFormData: FormData | null = null;

      const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        submittedFormData = new FormData(e.currentTarget);
      };

      render(
        <form onSubmit={handleSubmit}>
          <IressSelect
            name="gender"
            data-testid="test-select"
            defaultValue={{ label: 'Male', value: 'male' }}
            options={[
              { label: 'Male', value: 'male' },
              { label: 'Female', value: 'female' },
            ]}
            readOnly
          />
          <button type="submit">Submit</button>
        </form>,
      );

      const submit = screen.getByRole('button', { name: 'Submit' });
      await userEvent.click(submit);

      expect(submittedFormData!.get('gender')).toBe('male');
    });

    it('includes a primitive defaultValue in native form submit data (FormData)', async () => {
      let submittedFormData: FormData | null = null;

      const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        submittedFormData = new FormData(e.currentTarget);
      };

      render(
        <form onSubmit={handleSubmit}>
          <IressSelect
            name="gender"
            data-testid="test-select"
            defaultValue="male"
            options={[
              { label: 'Male', value: 'male' },
              { label: 'Female', value: 'female' },
            ]}
          />
          <button type="submit">Submit</button>
        </form>,
      );

      const submit = screen.getByRole('button', { name: 'Submit' });
      await userEvent.click(submit);

      expect(submittedFormData!.get('gender')).toBe('male');
    });

    it('includes a primitive defaultValue in native form submit data (FormData) when readOnly', async () => {
      let submittedFormData: FormData | null = null;

      const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        submittedFormData = new FormData(e.currentTarget);
      };

      render(
        <form onSubmit={handleSubmit}>
          <IressSelect
            name="gender"
            data-testid="test-select"
            defaultValue="male"
            options={[
              { label: 'Male', value: 'male' },
              { label: 'Female', value: 'female' },
            ]}
            readOnly
          />
          <button type="submit">Submit</button>
        </form>,
      );

      const submit = screen.getByRole('button', { name: 'Submit' });
      await userEvent.click(submit);

      expect(submittedFormData!.get('gender')).toBe('male');
    });

    it('resets native select value when form.reset() is called', async () => {
      interface TestFormData {
        provider: string;
      }

      const FormWithNativeSelectAndReset = () => {
        const formRef = useRef<FormRef<TestFormData>>(null);

        return (
          <IressForm<TestFormData>
            ref={formRef}
            mode="onBlur"
            reValidateMode="onChange"
            defaultValues={{ provider: '' }}
          >
            <IressFormField<TestFormData>
              label="Provider"
              name="provider"
              rules={{ required: 'Select a provider' }}
              render={(properties) => (
                <IressSelect
                  native
                  {...properties}
                  data-testid="native-select"
                  options={[
                    { value: '', label: 'Select...' },
                    { value: 'option1', label: 'Option 1' },
                    { value: 'option2', label: 'Option 2' },
                  ]}
                />
              )}
            />
            <IressButton onClick={() => formRef.current?.reset()}>
              Reset
            </IressButton>
          </IressForm>
        );
      };

      render(<FormWithNativeSelectAndReset />);

      const select = screen.getByRole('combobox');
      expect(select).toHaveValue('');

      await userEvent.selectOptions(select, 'option1');
      expect(select).toHaveValue('option1');

      const resetButton = screen.getByRole('button', { name: 'Reset' });
      await userEvent.click(resetButton);

      expect(select).toHaveValue('');
    });

    it('triggers required validation on blur for native select in onBlur mode', async () => {
      interface TestFormData {
        selection: string;
      }

      render(
        <IressForm<TestFormData> mode="onBlur" reValidateMode="onChange">
          <IressFormField<TestFormData>
            label="Select an option"
            name="selection"
            rules={{ required: 'Please select an option' }}
            render={(properties) => (
              <IressSelect
                native
                {...properties}
                data-testid="native-select-on-blur"
                options={[
                  { value: '', label: ' ' },
                  { value: 'option1', label: 'Option 1' },
                ]}
              />
            )}
          />
          <IressButton>Next</IressButton>
        </IressForm>,
      );

      const select = screen.getByTestId('native-select-on-blur__select');
      select.focus();
      expect(select).toHaveFocus();

      await userEvent.tab();

      expect(
        await screen.findByText('Please select an option'),
      ).toBeInTheDocument();
    });

    it('resets non-native select value when form.reset() is called', async () => {
      interface TestFormData {
        provider: string;
      }

      const FormWithSelectAndReset = () => {
        const formRef = useRef<FormRef<TestFormData>>(null);

        return (
          <IressForm<TestFormData>
            ref={formRef}
            mode="onBlur"
            reValidateMode="onChange"
            defaultValues={{ provider: '' }}
          >
            <IressFormField<TestFormData>
              label="Provider"
              name="provider"
              render={(properties) => (
                <IressSelect
                  {...properties}
                  data-testid="non-native-select"
                  options={[
                    { value: 'option1', label: 'Option 1' },
                    { value: 'option2', label: 'Option 2' },
                  ]}
                />
              )}
            />
            <IressButton onClick={() => formRef.current?.reset()}>
              Reset
            </IressButton>
          </IressForm>
        );
      };

      render(<FormWithSelectAndReset />);

      const combobox = screen.getByRole('combobox');
      const hiddenInput = screen.getByTestId('non-native-select__hidden-input');

      expect(hiddenInput).toHaveValue('');

      await userEvent.click(combobox);
      const option = await screen.findByRole('option', { name: 'Option 1' });
      await userEvent.click(option);

      expect(hiddenInput).toHaveValue('option1');
      expect(combobox).toHaveTextContent('Option 1');

      const resetButton = screen.getByRole('button', { name: 'Reset' });
      await userEvent.click(resetButton);

      expect(hiddenInput).toHaveValue('');
      expect(combobox).not.toHaveTextContent('Option 1');
    });
  });

  describe('native', () => {
    const NATIVE_OPTIONS = [
      { value: 'option1', label: 'Option 1' },
      { value: 'option2', label: 'Option 2' },
    ];

    it('passes required to the native select', () => {
      render(
        <IressSelect
          native
          required
          data-testid="native-select"
          options={NATIVE_OPTIONS}
        />,
      );

      expect(screen.getByTestId('native-select__select')).toBeRequired();
    });

    it('applies styling props to the native select', () => {
      render(
        <IressSelect
          native
          p="lg"
          data-testid="native-select"
          options={NATIVE_OPTIONS}
        />,
      );

      expect(screen.getByTestId('native-select')).toHaveClass('p_spacing.6');
    });

    it('passes aria and other select attributes to the native select', () => {
      const onFocus = vi.fn();

      render(
        <IressSelect
          native
          aria-describedby="native-select-hint"
          aria-invalid
          aria-label="Choose an option"
          autoFocus
          data-testid="native-select"
          form="native-select-form"
          onFocus={onFocus}
          options={NATIVE_OPTIONS}
        />,
      );

      const select = screen.getByTestId('native-select__select');
      expect(select).toHaveAttribute('aria-describedby', 'native-select-hint');
      expect(select).toHaveAttribute('aria-invalid', 'true');
      expect(select).toHaveAccessibleName('Choose an option');
      expect(select).toHaveAttribute('form', 'native-select-form');
      expect(select).toHaveFocus();
      expect(onFocus).toHaveBeenCalled();
    });

    it('does not pass popover props to the native select', () => {
      const popoverProps = {
        contentStyle: { p: 'md' },
        displayMode: 'overlay',
        fluid: true,
        focusStartIndex: 'first',
        nested: true,
        offset: 4,
        onNavigate: vi.fn(),
      } as unknown as IressSelectProps<false, true>;

      render(
        <IressSelect
          native
          {...popoverProps}
          data-testid="native-select"
          options={NATIVE_OPTIONS}
        />,
      );

      const select = screen.getByTestId('native-select__select');
      for (const attribute of [
        'contentstyle',
        'displaymode',
        'fluid',
        'focusstartindex',
        'nested',
        'offset',
      ]) {
        expect(select).not.toHaveAttribute(attribute);
      }
    });

    it('links the validation error to the native select in a form field', async () => {
      interface TestFormData {
        selection: string;
      }

      render(
        <IressForm<TestFormData> mode="onBlur">
          <IressFormField<TestFormData>
            label="Select an option"
            name="selection"
            rules={{ required: 'Please select an option' }}
            render={(properties) => (
              <IressSelect
                native
                {...properties}
                data-testid="native-select"
                options={[{ value: '', label: ' ' }, ...NATIVE_OPTIONS]}
              />
            )}
          />
          <IressButton>Next</IressButton>
        </IressForm>,
      );

      const select = screen.getByTestId('native-select__select');
      select.focus();
      await userEvent.tab();

      await screen.findByText('Please select an option');
      expect(select).toHaveAttribute('aria-invalid', 'true');
      expect(select).toHaveAccessibleDescription(/Please select an option/);
    });
  });
});
