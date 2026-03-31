import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

const formatKES = (value: number) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return String(value);
};

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg px-3 py-2 text-sm">
      <p className="font-medium text-gray-700 dark:text-slate-300 mb-1">{label}</p>
      <p className="text-emerald-700 dark:text-emerald-400 font-semibold">
        KES {payload[0].value.toLocaleString('en-KE')}
      </p>
    </div>
  );
};

interface RevenueTrendChartProps {
  data: Array<{ month: string; label: string; revenue: number }>;
  loading?: boolean;
}

const RevenueTrendChart = ({ data, loading }: RevenueTrendChartProps) => {
  const chartData = data.map((d) => ({ ...d, name: d.label }));

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
      <div className="flex items-center gap-3 mb-1">
        <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg">
          <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wider">
            Platform Revenue Trend
          </h3>
          <p className="text-xs text-gray-400 dark:text-slate-500">Last 12 months · actual payments</p>
        </div>
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="h-[200px] flex items-center justify-center">
            <div className="animate-pulse text-sm text-gray-400 dark:text-slate-500">Loading trend data…</div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatKES}
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
                width={44}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#revenueGradient)"
                dot={false}
                activeDot={{ r: 4, fill: '#10b981' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default RevenueTrendChart;
