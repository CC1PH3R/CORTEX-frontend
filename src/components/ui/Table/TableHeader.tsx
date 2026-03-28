import PropTypes from 'prop-types';
import type { ReactNode } from 'react';

interface TableHeaderProps {
  children: ReactNode;
  className?: string;
}

export default function TableHeader({
  children,
  className = ''
}: TableHeaderProps) {
  return (
    <thead className={`bg-gray-50 ${className}`}>
      {children}
    </thead>
  );
}

TableHeader.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string
};
