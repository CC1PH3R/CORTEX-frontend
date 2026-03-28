import PropTypes from 'prop-types';
import type { ReactNode } from 'react';
import Card from './Card';

type MetricVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info';
type TrendDirection = 'up' | 'down' | 'neutral';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  trend?: TrendDirection;
  trendValue?: string;
  variant?: MetricVariant;
  className?: string;
}

export default function MetricCard({
  title,
  value,
  icon,
  trend,
  trendValue,
  variant = 'primary',
  className = ''
}: MetricCardProps) {
  const variantStyles: Record<MetricVariant, string> = {
    primary: 'bg-blue-50 text-blue-600',
    success: 'bg-green-50 text-green-600',
    warning: 'bg-yellow-50 text-yellow-600',
    danger: 'bg-red-50 text-red-600',
    info: 'bg-purple-50 text-purple-600'
  };

  const trendStyles: Record<TrendDirection, string> = {
    up: 'text-green-600',
    down: 'text-red-600',
    neutral: 'text-gray-600'
  };

  return (
    <Card className={className}>
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
            
            {trend && trendValue && (
              <p className={`text-sm mt-2 ${trendStyles[trend]}`}>
                {trend === 'up' && '↑ '}
                {trend === 'down' && '↓ '}
                {trendValue}
              </p>
            )}
          </div>
          
          {icon && (
            <div className={`p-3 rounded-lg ${variantStyles[variant]}`}>
              {icon}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

MetricCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.node,
  trend: PropTypes.oneOf(['up', 'down', 'neutral']),
  trendValue: PropTypes.string,
  variant: PropTypes.oneOf(['primary', 'success', 'warning', 'danger', 'info']),
  className: PropTypes.string
};
