import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import type { ReactNode } from 'react';

type HeaderAlign = 'left' | 'center' | 'right';

interface TableHeaderCellProps {
  children: ReactNode;
  sortable?: boolean;
  sortKey?: string;
  currentSort?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  align?: HeaderAlign;
  className?: string;
}

export default function TableHeaderCell({
  children,
  sortable = false,
  sortKey,
  currentSort,
  sortDirection,
  onSort,
  align = 'left',
  className = ''
}: TableHeaderCellProps) {
  const alignStyles: Record<HeaderAlign, string> = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
  };

  const flexAlignStyles: Record<HeaderAlign, string> = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end'
  };

  const handleSort = () => {
    if (sortable && onSort && sortKey) {
      onSort(sortKey);
    }
  };

  const isSorted = sortable && currentSort === sortKey;
  const SortIcon = isSorted
    ? sortDirection === 'asc'
      ? ChevronUp
      : ChevronDown
    : ChevronsUpDown;

  return (
    <th
      className={`px-6 py-3 ${alignStyles[align]} text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider ${sortable ? 'cursor-pointer select-none hover:bg-gray-100 dark:hover:bg-slate-600/50' : ''} ${className}`}
      onClick={handleSort}
    >
      <div className={`flex items-center gap-2 ${flexAlignStyles[align]}`}>
        {children}
        {sortable && (
          <SortIcon className={`w-4 h-4 ${isSorted ? 'text-blue-600 dark:text-sky-400' : 'text-gray-400 dark:text-slate-500'}`} />
        )}
      </div>
    </th>
  );
}
