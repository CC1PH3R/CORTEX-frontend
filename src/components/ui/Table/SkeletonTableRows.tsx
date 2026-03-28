import PropTypes from 'prop-types';

interface ColumnConfig {
  width: string;
  height: string;
}

interface SkeletonTableRowsProps {
  rowCount?: number;
  columnCount?: number | (string | ColumnConfig)[];
  className?: string;
}

export default function SkeletonTableRows({
  rowCount = 5,
  columnCount = 6,
  className = ''
}: SkeletonTableRowsProps) {
  // Normalize column configs
  const columns: ColumnConfig[] = Array.isArray(columnCount)
    ? columnCount.map((col) => {
        if (typeof col === 'string') {
          return { width: col, height: 'h-7' };
        }
        return {
          ...col,
          width: col.width || 'w-full',
          height: col.height || 'h-7'
        };
      })
    : Array.from({ length: columnCount as number }).map(() => ({ width: 'w-full', height: 'h-7' }));

  return (
    <>
      {Array.from({ length: rowCount }).map((_, rowIndex) => (
        <tr key={`skeleton-row-${rowIndex}`} className={`animate-pulse ${className}`}>
          {columns.map((colConfig, colIndex) => (
            <td key={`skeleton-cell-${rowIndex}-${colIndex}`} className="px-6 py-4 whitespace-nowrap">
              <div className={`${colConfig.height} bg-gray-200 rounded ${colConfig.width}`}></div>
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

SkeletonTableRows.propTypes = {
  rowCount: PropTypes.number,
  columnCount: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.arrayOf(
      PropTypes.oneOfType([
        PropTypes.string,
        PropTypes.shape({
          width: PropTypes.string,
          height: PropTypes.string
        })
      ])
    )
  ]),
  className: PropTypes.string
};