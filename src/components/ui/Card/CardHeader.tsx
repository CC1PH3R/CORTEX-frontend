import PropTypes from 'prop-types';
import type { ReactNode } from 'react';

interface CardHeaderProps {
  title?: string;
  subtitle?: string;
  description?: string;
  children?: ReactNode;
  actions?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export default function CardHeader({
  title,
  subtitle,
  description,
  children,
  actions,
  action,
  icon,
  className = ''
}: CardHeaderProps) {
  const displaySubtitle = subtitle || description;
  const displayActions = actions || action;
  return (
    <div className={`px-6 py-4 border-b border-gray-200 ${className}`}>
      {children || (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {icon && icon}
            <div>
              {title && (
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
              )}
              {displaySubtitle && (
                <p className="text-sm text-gray-600 mt-1">{displaySubtitle}</p>
              )}
            </div>
          </div>
          
          {displayActions && (
            <div className="flex items-center gap-2">
              {displayActions}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

CardHeader.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  description: PropTypes.string,
  children: PropTypes.node,
  actions: PropTypes.node,
  action: PropTypes.node,
  icon: PropTypes.node,
  className: PropTypes.string
};
