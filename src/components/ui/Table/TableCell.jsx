import PropTypes from 'prop-types';

export default function TableCell({
  children,
  align = 'left',
  className = ''
}) {
  const alignStyles = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
  };

  return (
    <td className={`px-6 py-4 whitespace-nowrap text-sm text-gray-900 ${alignStyles[align]} ${className}`}>
      {children}
    </td>
  );
}

TableCell.propTypes = {
  children: PropTypes.node,
  align: PropTypes.oneOf(['left', 'center', 'right']),
  className: PropTypes.string
};
