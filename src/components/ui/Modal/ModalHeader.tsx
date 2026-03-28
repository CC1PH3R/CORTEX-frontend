import PropTypes from 'prop-types';
import type { ReactNode } from 'react';

interface ModalHeaderProps {
  children: ReactNode;
  className?: string;
}

export default function ModalHeader({ children, className = '' }: ModalHeaderProps) {
  return (
    <div className={`flex items-center justify-between p-6 border-b border-gray-200 ${className}`}>
      <div className="flex-1 pr-8">
        {children}
      </div>
    </div>
  );
}

ModalHeader.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string
};
