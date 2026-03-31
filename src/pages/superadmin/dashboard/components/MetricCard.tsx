import { TrendingUp, TrendingDown } from 'lucide-react';
import Card from '../../../../components/ui/Card/Card';

const COLOR_VARIANTS = {
  green:  { bg: 'bg-green-50 dark:bg-green-900/30',  icon: 'text-green-600 dark:text-green-400'  },
  blue:   { bg: 'bg-blue-50 dark:bg-blue-900/30',   icon: 'text-blue-600 dark:text-blue-400'   },
  purple: { bg: 'bg-purple-50 dark:bg-purple-900/30', icon: 'text-purple-600 dark:text-purple-400' },
  orange: { bg: 'bg-orange-50 dark:bg-orange-900/30', icon: 'text-orange-600 dark:text-orange-400' },
  red:    { bg: 'bg-red-50 dark:bg-red-900/30',    icon: 'text-red-600 dark:text-red-400'    },
};

const MetricCard = ({ title, value, subtitle, icon: Icon, trend, color = 'green', onClick }: { title: string; value: string | number; subtitle?: string; icon: React.ComponentType<{ size?: number; className?: string }>; trend?: number; color?: string; onClick?: () => void }) => {
  const colors = (COLOR_VARIANTS as Record<string, Record<string, string>>)[color] ?? COLOR_VARIANTS.green;
  const trendIsPositive = (trend ?? 0) > 0;
  const trendIsNegative = (trend ?? 0) < 0;

  return (
    <Card
      clickable={!!onClick}
      onClick={onClick}
      className={`p-6 shadow-none transition-all ${onClick ? 'hover:border-green-300 hover:shadow-md' : ''}`}
    >
      {/* Icon + Trend */}
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colors.bg}`}>
          <Icon className={`h-6 w-6 ${colors.icon}`} />
        </div>

        {trend !== undefined && trend !== null && (
          <div className={`flex items-center gap-1 text-sm font-medium ${
            trendIsPositive ? 'text-green-600' : trendIsNegative ? 'text-red-600' : 'text-gray-600 dark:text-slate-400'
          }`}>
            {trendIsPositive && <TrendingUp size={16} />}
            {trendIsNegative && <TrendingDown size={16} />}
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div>
        <p className="text-sm text-gray-600 dark:text-slate-400 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-800 dark:text-slate-200 mb-1">{value}</h3>
        <p className="text-sm text-gray-500 dark:text-slate-400">{subtitle}</p>
      </div>
    </Card>
  );
};

export default MetricCard;
