import PropTypes from 'prop-types';
import { FileX, Search, Package, AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';

type EmptyStateVariant = 'default' | 'search' | 'error' | 'empty';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  variant?: EmptyStateVariant;
  action?: ReactNode;
  className?: string;
}

export default function EmptyState({
  title = 'No data found',
  description,
  icon,
  variant = 'default',
  action,
  className = ''
}: EmptyStateProps) {
  const defaultIcons: Record<EmptyStateVariant, ReactNode> = {
    default: <Package className="w-16 h-16 text-gray-400" />,
    search: <Search className="w-16 h-16 text-gray-400" />,
    error: <AlertCircle className="w-16 h-16 text-red-400" />,
    empty: <FileX className="w-16 h-16 text-gray-400" />
  };

  const displayIcon = icon || defaultIcons[variant] || defaultIcons.default;

  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}>
      <div className="mb-4">
        {displayIcon}
      </div>
      
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {title}
      </h3>
      
      {description && (
        <p className="text-sm text-gray-600 mb-6 max-w-md">
          {description}
        </p>
      )}
      
      {action && (
        <div>
          {action}
        </div>
      )}
    </div>
  );
}

EmptyState.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  icon: PropTypes.node,
  variant: PropTypes.oneOf(['default', 'search', 'error', 'empty']),
  action: PropTypes.node,
  className: PropTypes.string
};
