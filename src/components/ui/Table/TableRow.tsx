import PropTypes from 'prop-types';
import type { ReactNode } from 'react';

interface TableRowProps {
  children: ReactNode;
  hoverable?: boolean;
  onClick?: () => void;
  className?: string;
}

export default function TableRow({
  children,
  hoverable = true,
  onClick,
  className = ''
}: TableRowProps) {
  const hoverStyles = hoverable ? 'hover:bg-gray-50' : '';
  const cursorStyles = onClick ? 'cursor-pointer' : '';

  return (
    <tr
      className={`${hoverStyles} ${cursorStyles} ${className}`}
      onClick={onClick}
    >
      {children}
    </tr>
  );
}

TableRow.propTypes = {
  children: PropTypes.node.isRequired,
  hoverable: PropTypes.bool,
  onClick: PropTypes.func,
  className: PropTypes.string
};
