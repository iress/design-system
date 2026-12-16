import {
  columnFacetingFeature,
  columnFilteringFeature,
  columnVisibilityFeature,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createSortedRowModel,
  filterFns,
  rowSortingFeature,
  sortFns,
  tableFeatures,
} from '@tanstack/react-table';

/**
 * Filter function that checks if the cell value is included in the array of selected filter values.
 */
export const tableInArrayFilterFn = (
  row: { getValue: (columnId: string) => unknown },
  columnId: string,
  filterValue: unknown[] | undefined,
): boolean => {
  if (!filterValue?.length) return true;
  return filterValue.includes(row.getValue(columnId));
};

/**
 * The TanStack Table features used by `IressTable`: sorting, column filtering,
 * faceting (for the unique values shown in the filter panel) and column
 * visibility (for the visible cells and columns).
 *
 * The built-in filter and sort functions are registered so columns can refer
 * to them by name, eg. `sortFn: 'alphanumeric'` or `filterFn: 'includesString'`.
 */
const features = tableFeatures({
  rowSortingFeature,
  columnFilteringFeature,
  columnFacetingFeature,
  columnVisibilityFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  filterFns: {
    ...filterFns,
    inArray: tableInArrayFilterFn,
  },
  sortFns,
});

/**
 * The TanStack Table features type used by `IressTable`. Use it as the first
 * type parameter of TanStack types, eg. `Row<IressTableFeatures, MyRow>`.
 *
 * It is an interface, not a type alias, so that docs and type errors show its
 * name rather than every feature it contains.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- see above
export interface IressTableFeatures extends Readonly<typeof features> {}

export const iressTableFeatures: IressTableFeatures = features;
