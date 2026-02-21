import PropTypes from 'prop-types';

export default function SkeletonTableRows({
  rowCount = 5,
  columnCount = 6,
  className = ''
}) {
  // Normalize column configs
  const columns = Array.isArray(columnCount)
    ? columnCount.map(col => {
        if (typeof col === 'string') {
          return { width: col, height: 'h-7' };
        }
        return {
          width: col.width || 'w-full',
          height: col.height || 'h-7',
          ...col
        };
      })
    : Array.from({ length: columnCount }).map(() => ({ width: 'w-full', height: 'h-7' }));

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