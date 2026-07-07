import { TrendingDown, TrendingUp } from 'lucide-react';
import type { ReactNode } from 'react';
import Card from './Card';

type MetricVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info';
type TrendDirection = 'up' | 'down' | 'neutral';
type MetricColor = 'green' | 'blue' | 'purple' | 'orange' | 'red';
type MetricLayout = 'inline' | 'featured';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  trend?: TrendDirection;
  trendValue?: string;
  trendPercent?: number;
  variant?: MetricVariant;
  color?: MetricColor;
  layout?: MetricLayout;
  onClick?: () => void;
  className?: string;
}

const VARIANT_STYLES: Record<MetricVariant, string> = {
  primary: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
  success: 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400',
  warning: 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400',
  danger: 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400',
  info: 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
};

const COLOR_STYLES: Record<MetricColor, { bg: string; icon: string }> = {
  green: { bg: 'bg-green-50 dark:bg-green-900/30', icon: 'text-green-600 dark:text-green-400' },
  blue: { bg: 'bg-blue-50 dark:bg-blue-900/30', icon: 'text-blue-600 dark:text-blue-400' },
  purple: { bg: 'bg-purple-50 dark:bg-purple-900/30', icon: 'text-purple-600 dark:text-purple-400' },
  orange: { bg: 'bg-orange-50 dark:bg-orange-900/30', icon: 'text-orange-600 dark:text-orange-400' },
  red: { bg: 'bg-red-50 dark:bg-red-900/30', icon: 'text-red-600 dark:text-red-400' },
};

const TREND_STYLES: Record<TrendDirection, string> = {
  up: 'text-green-600 dark:text-green-400',
  down: 'text-red-600 dark:text-red-400',
  neutral: 'text-gray-600 dark:text-slate-400',
};

export default function MetricCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendValue,
  trendPercent,
  variant = 'primary',
  color = 'green',
  layout = 'inline',
  onClick,
  className = '',
}: MetricCardProps) {
  if (layout === 'featured') {
    const colors = COLOR_STYLES[color];
    const trendIsPositive = (trendPercent ?? 0) > 0;
    const trendIsNegative = (trendPercent ?? 0) < 0;

    return (
      <Card
        clickable={!!onClick}
        onClick={onClick}
        className={`p-6 shadow-none transition-all ${onClick ? 'hover:border-green-300 hover:shadow-md' : ''} ${className}`}
      >
        <div className="flex items-center justify-between mb-4">
          {icon && (
            <div className={`p-3 rounded-lg ${colors.bg}`}>
              {icon}
            </div>
          )}

          {trendPercent !== undefined && trendPercent !== null && (
            <div
              className={`flex items-center gap-1 text-sm font-medium ${
                trendIsPositive
                  ? 'text-green-600'
                  : trendIsNegative
                    ? 'text-red-600'
                    : 'text-gray-600 dark:text-slate-400'
              }`}
            >
              {trendIsPositive && <TrendingUp size={16} />}
              {trendIsNegative && <TrendingDown size={16} />}
              <span>{Math.abs(trendPercent)}%</span>
            </div>
          )}
        </div>

        <div>
          <p className="text-sm text-gray-600 dark:text-slate-400 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-gray-800 dark:text-slate-200 mb-1">{value}</h3>
          {subtitle && <p className="text-sm text-gray-500 dark:text-slate-400">{subtitle}</p>}
        </div>
      </Card>
    );
  }

  return (
    <Card className={className} clickable={!!onClick} onClick={onClick}>
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600 dark:text-slate-400">{title}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-slate-100 mt-2">{value}</p>

            {subtitle && (
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{subtitle}</p>
            )}

            {trend && trendValue && (
              <p className={`text-sm mt-2 ${TREND_STYLES[trend]}`}>
                {trend === 'up' && '↑ '}
                {trend === 'down' && '↓ '}
                {trendValue}
              </p>
            )}
          </div>

          {icon && (
            <div className={`p-3 rounded-lg ${VARIANT_STYLES[variant]}`}>
              {icon}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
