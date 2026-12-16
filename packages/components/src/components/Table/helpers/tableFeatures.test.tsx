import { renderHook } from '@testing-library/react';
import { filterFns, sortFns } from '@tanstack/react-table';
import type { PropsWithChildren } from 'react';
import { TableProvider } from '../TableProvider';
import { useTable } from '../hooks/useTable';
import type { IressTableColumn } from './composeTableColumnDefs';
import { iressTableFeatures, tableInArrayFilterFn } from './tableFeatures';

interface TestRow {
  name: string;
  qty: number;
  type: string;
}

const ROWS: TestRow[] = [
  { name: 'Apple', qty: 3, type: 'Fruit' },
  { name: 'Carrot', qty: 1, type: 'Vegetable' },
];

const row = (value: unknown) => ({ getValue: () => value });

const renderTableApi = (columns: IressTableColumn<TestRow, unknown>[]) =>
  renderHook(() => useTable<TestRow>(), {
    wrapper: ({ children }: PropsWithChildren) => (
      <TableProvider rows={ROWS} columns={columns}>
        {children}
      </TableProvider>
    ),
  }).result.current.api;

describe('tableInArrayFilterFn', () => {
  it('keeps every row when no filter values are selected', () => {
    expect(tableInArrayFilterFn(row('Fruit'), 'type', [])).toBe(true);
    expect(tableInArrayFilterFn(row('Fruit'), 'type', undefined)).toBe(true);
  });

  it('keeps a row whose value is one of the selected values', () => {
    expect(
      tableInArrayFilterFn(row('Fruit'), 'type', ['Fruit', 'Vegetable']),
    ).toBe(true);
  });

  it('removes a row whose value is not one of the selected values', () => {
    expect(tableInArrayFilterFn(row('Fruit'), 'type', ['Vegetable'])).toBe(
      false,
    );
  });
});

describe('iressTableFeatures', () => {
  it('registers the built-in sort functions so columns can use them by name', () => {
    expect(iressTableFeatures.sortFns).toMatchObject(sortFns);
  });

  it('registers the built-in filter functions and inArray', () => {
    expect(iressTableFeatures.filterFns).toMatchObject({
      ...filterFns,
      inArray: tableInArrayFilterFn,
    });
  });

  it('resolves a sort function name on a column', () => {
    const api = renderTableApi([{ key: 'name', sortFn: 'text' }]);

    expect(api.getColumn('name')?.getSortFn()).toBe(sortFns.text);
  });

  it('resolves a filter function name on a column', () => {
    const api = renderTableApi([
      { key: 'name', filter: { filterFn: 'includesString' } },
    ]);

    expect(api.getColumn('name')?.getFilterFn()).toBe(filterFns.includesString);
  });
});
