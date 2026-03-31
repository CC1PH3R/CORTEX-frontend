import type { ReactNode } from 'react';

type CellAlign = 'left' | 'center' | 'right';

interface TableCellProps {
  children?: ReactNode;
  align?: CellAlign;
  className?: string;
  colSpan?: number;
  onClick?: () => void;
}

export default function TableCell({
  children,
  align = 'left',
  className = '',
  colSpan,
  onClick
}: TableCellProps) {
  const alignStyles: Record<CellAlign, string> = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
  };

  return (
    <td
      colSpan={colSpan}
      onClick={onClick}
      className={`px-6 py-4 text-sm text-gray-900 dark:text-slate-200 align-middle ${alignStyles[align]} ${className}`}
    >
      {children}
    </td>
  );
}
