import PropTypes from 'prop-types';
import type { ReactNode } from 'react';

export type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'default' | 'purple' | 'orange' | 'secondary' | 'primary';
export type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: ReactNode;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

export default function Badge({
  variant = 'default',
  size = 'md',
  icon = null,
  dot = false,
  children,
  className = ''
}: BadgeProps) {
  const baseStyles = 'inline-flex items-center gap-1 font-medium rounded-full';

  const variantStyles: Record<BadgeVariant, string> = {
    success: 'bg-green-100 text-green-800 border-green-200',
    danger: 'bg-red-100 text-red-800 border-red-200',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    info: 'bg-blue-100 text-blue-800 border-blue-200',
    default: 'bg-gray-100 text-gray-800 border-gray-200',
    purple: 'bg-purple-100 text-purple-800 border-purple-200',
    orange: 'bg-orange-100 text-orange-800 border-orange-200',
    secondary: 'bg-gray-100 text-gray-600 border-gray-200',
    primary: 'bg-blue-100 text-blue-800 border-blue-200'
  };

  const sizeStyles: Record<BadgeSize, string> = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-xs',
    lg: 'px-4 py-1.5 text-sm'
  };

  const badgeClasses = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;

  return (
    <span className={badgeClasses}>
      {dot && (
        <span className={`h-1.5 w-1.5 rounded-full ${variant === 'success' ? 'bg-green-600' : variant === 'danger' ? 'bg-red-600' : variant === 'warning' ? 'bg-yellow-600' : 'bg-gray-600'}`} />
      )}
      {icon}
      {children}
    </span>
  );
}

Badge.propTypes = {
  variant: PropTypes.oneOf(['success', 'danger', 'warning', 'info', 'default', 'purple', 'orange']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  icon: PropTypes.node,
  dot: PropTypes.bool,
  children: PropTypes.node.isRequired,
  className: PropTypes.string
};
