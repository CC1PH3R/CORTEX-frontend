import { useEffect, useMemo } from 'react';
import { EmptyState, Pagination, SearchInput, SkeletonTableRows, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '@/components/ui';
import { usePagination, useSearch, useSorting } from '@/hooks';
import type { ReactNode } from 'react';

type SortDirection = 'asc' | 'desc';
type ColumnAlign = 'left' | 'center' | 'right';

export interface DataTableColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  sortKey?: string;
  render?: (row: T) => ReactNode;
  className?: string;
  headerClassName?: string;
  align?: ColumnAlign;
}

interface DataTableProps<T extends object> {
  columns: DataTableColumn<T>[];
  data: T[];
  loading?: boolean;
  searchable?: boolean;
  searchFields?: string[];
  searchPlaceholder?: string;
  pageSize?: number;
  emptyState?: ReactNode | ((context: { searchTerm: string }) => ReactNode);
  onRowClick?: (row: T) => void;
  rowClassName?: string | ((row: T) => string);
  getRowKey?: (row: T, index: number) => string | number;
  initialSort?: { key: string; direction?: SortDirection };
  toolbarContent?: ReactNode;
  wrapperClassName?: string;
}

function getNestedValue<T extends object>(item: T, keyPath: string): unknown {
  if (!keyPath.includes('.')) {
    return (item as Record<string, unknown>)[keyPath];
  }

  return keyPath
    .split('.')
    .reduce<unknown>((acc, key) => (acc as Record<string, unknown>)?.[key], item);
}

export default function DataTable<T extends object>({
  columns,
  data,
  loading = false,
  searchable = false,
  searchFields = [],
  searchPlaceholder = 'Search...',
  pageSize = 20,
  emptyState,
  onRowClick,
  rowClassName,
  getRowKey,
  initialSort,
  toolbarContent,
  wrapperClassName = '',
}: DataTableProps<T>) {
  const safeData = useMemo(() => (Array.isArray(data) ? data : []), [data]);
  const { searchTerm, setSearchTerm, clearSearch, filteredData } = useSearch(safeData, searchFields);

  const initialSortKey = initialSort?.key ?? '';
  const initialSortDirection = initialSort?.direction ?? 'asc';
  const { sortedData, sortKey, sortDirection, handleSort } = useSorting(
    filteredData,
    initialSortKey,
    initialSortDirection
  );

  const { currentPage, totalPages, startIndex, endIndex, goToPage, itemsPerPage } = usePagination(
    sortedData?.length || 0,
    pageSize
  );

  useEffect(() => {
    if (totalPages === 0) {
      if (currentPage !== 1) goToPage(1);
      return;
    }
    if (currentPage > totalPages) {
      goToPage(totalPages);
    }
  }, [currentPage, totalPages, goToPage]);

  const paginatedRows = useMemo(
    () => (sortedData || []).slice(startIndex, endIndex),
    [sortedData, startIndex, endIndex]
  );

  const headerSortHandler = (column: DataTableColumn<T>) => {
    if (!column.sortable) return;
    handleSort(column.sortKey || column.key);
    goToPage(1);
  };

  const defaultEmptyState = (
    <EmptyState
      title="No data found"
      description={
        searchTerm ? 'No rows match your search criteria.' : 'No records available for this table.'
      }
    />
  );

  const resolvedEmptyState =
    typeof emptyState === 'function' ? emptyState({ searchTerm }) : emptyState || defaultEmptyState;

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden ${wrapperClassName}`}>
      {(searchable || toolbarContent) && (
        <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {searchable && (
              <SearchInput
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  goToPage(1);
                }}
                onClear={() => {
                  clearSearch();
                  goToPage(1);
                }}
                placeholder={searchPlaceholder}
                disabled={loading}
                debounceMs={0}
                className="flex-1 min-w-52"
              />
            )}
            {toolbarContent}
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            {loading
              ? 'Loading table data...'
              : `Showing ${Math.min(startIndex + 1, sortedData?.length || 0)}-${Math.min(
                  endIndex,
                  sortedData?.length || 0
                )} of ${sortedData?.length || 0} rows`}
          </p>
        </div>
      )}

      <Table className="w-full">
        <TableHeader className="border-b border-gray-200 dark:border-slate-700">
          <TableRow hoverable={false}>
            {columns.map((column) => {
              const key = column.sortKey || column.key;
              return (
                <TableHeaderCell
                  key={column.key}
                  sortable={column.sortable}
                  sortKey={key}
                  currentSort={sortKey}
                  sortDirection={sortDirection}
                  onSort={() => headerSortHandler(column)}
                  align={column.align}
                  className={column.headerClassName}
                >
                  {column.label}
                </TableHeaderCell>
              );
            })}
          </TableRow>
        </TableHeader>

        <TableBody>
          {loading ? (
            <SkeletonTableRows rowCount={Math.min(pageSize, 10)} columnCount={columns.length} />
          ) : paginatedRows.length === 0 ? (
            <TableRow hoverable={false}>
              <TableCell colSpan={columns.length}>{resolvedEmptyState}</TableCell>
            </TableRow>
          ) : (
            paginatedRows.map((row, rowIndex) => {
              const resolvedRowClassName =
                typeof rowClassName === 'function' ? rowClassName(row) : rowClassName;
              const rowKey = getRowKey?.(row, rowIndex) ?? `${startIndex + rowIndex}`;

              return (
                <TableRow
                  key={rowKey}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={resolvedRowClassName}
                >
                  {columns.map((column) => {
                    const content = column.render
                      ? column.render(row)
                      : (getNestedValue(row, column.key) as ReactNode);

                    return (
                      <TableCell
                        key={`${rowKey}-${column.key}`}
                        align={column.align}
                        className={column.className}
                      >
                        {content}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={sortedData?.length || 0}
          itemsPerPage={itemsPerPage}
          onPageChange={goToPage}
        />
      )}
    </div>
  );
}
