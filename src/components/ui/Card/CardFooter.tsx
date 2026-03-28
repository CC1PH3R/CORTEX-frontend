import PropTypes from 'prop-types';
import type { ReactNode } from 'react';

interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

export default function CardFooter({
  children,
  className = ''
}: CardFooterProps) {
  return (
    <div className={`px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-lg ${className}`}>
      {children}
    </div>
  );
}

CardFooter.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string
};
