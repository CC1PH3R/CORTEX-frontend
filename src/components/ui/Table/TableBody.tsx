import PropTypes from 'prop-types';
import type { ReactNode } from 'react';

interface TableBodyProps {
  children: ReactNode;
  className?: string;
}

export default function TableBody({
  children,
  className = ''
}: TableBodyProps) {
  return (
    <tbody className={`bg-white divide-y divide-gray-200 ${className}`}>
      {children}
    </tbody>
  );
}

TableBody.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string
};
