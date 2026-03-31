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
    primary: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    success: 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    warning: 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400',
    danger: 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400',
    info: 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
  };

  const trendStyles: Record<TrendDirection, string> = {
    up: 'text-green-600 dark:text-green-400',
    down: 'text-red-600 dark:text-red-400',
    neutral: 'text-gray-600 dark:text-slate-400'
  };

  return (
    <Card className={className}>
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600 dark:text-slate-400">{title}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-slate-100 mt-2">{value}</p>
            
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
