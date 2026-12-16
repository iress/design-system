import {
  type Context,
  createContext,
  type PropsWithChildren,
  useMemo,
} from 'react';
import { type ReactTable, useTable } from '@tanstack/react-table';
import { composeTableInitialSorting } from './helpers/composeTableInitialSorting';
import { composeTableInitialColumnFilters } from './helpers/composeTableInitialColumnFilters';
import {
  composeTableColumnDefs,
  type IressTableColumn,
} from './helpers/composeTableColumnDefs';
import {
  iressTableFeatures,
  type IressTableFeatures,
} from './helpers/tableFeatures';

export interface TableProviderProps<
  TRow extends object,
  TVal = unknown,
> extends PropsWithChildren {
  columns?: IressTableColumn<TRow, TVal>[];
  rows: TRow[];
}

export interface TableContextValue<TRow extends object, TVal = unknown> {
  api: ReactTable<IressTableFeatures, TRow>;
  getColumnByKey: (key: string) => IressTableColumn<TRow, TVal> | undefined;
}

function createTableContext<TRow extends object, TVal = unknown>() {
  return createContext<TableContextValue<TRow, TVal> | undefined>(undefined);
}

// eslint-disable-next-line react-refresh/only-export-components -- Its easier to keep this function here for context
export function getTableContext<TRow extends object, TVal = unknown>() {
  return TableContext as unknown as Context<TableContextValue<TRow, TVal>>;
}

// eslint-disable-next-line react-refresh/only-export-components -- Context export for use throughout the component tree
export const TableContext = createTableContext();

export const TableProvider = <TRow extends object, TVal = unknown>({
  children,
  columns,
  rows,
}: TableProviderProps<TRow, TVal>) => {
  const columnDefinitions = useMemo(() => {
    return composeTableColumnDefs(rows, columns);
  }, [columns, rows]);

  const api = useTable({
    features: iressTableFeatures,
    columns: columnDefinitions,
    data: rows,
    initialState: {
      sorting: composeTableInitialSorting(columns),
      columnFilters: composeTableInitialColumnFilters(columns),
    },
  });

  const context: TableContextValue<TRow, TVal> = useMemo(
    () => ({
      api,
      getColumnByKey: (key) => columns?.find((column) => column.key === key),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only update when columns and rows change
    [rows, columns, api.state.sorting, api.state.columnFilters],
  );

  const { Provider } = getTableContext<TRow, TVal>();
  return <Provider value={context}>{children}</Provider>;
};

TableProvider.displayName = 'TableProvider';
