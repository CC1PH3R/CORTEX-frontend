import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import EmptyState from '../../../../components/ui/EmptyState';
import { TrendingUp } from 'lucide-react';

const formatShortDate = (dateStr: string) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-KE', { month: 'short', day: 'numeric' });
};

const formatKES = (value: number) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return String(value);
};

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; payload: Record<string, unknown> }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  const revenue = payload[0].value;
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg px-3 py-2 text-sm">
      <p className="text-gray-500 dark:text-slate-400 text-xs mb-1">{formatShortDate(label ?? '')}</p>
      <p className="font-semibold text-blue-700">
        KES {revenue.toLocaleString('en-KE')}
      </p>
    </div>
  );
};

const RevenueChart = ({ data }: { data?: { date: string; revenue: number }[] }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6 flex flex-col">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-4 uppercase tracking-wider">Revenue Trend — Last 30 Days</h2>
        <div className="flex-1 flex items-center justify-center py-8">
          <EmptyState
            icon={<TrendingUp size={36} className="text-gray-300" />}
            title="No revenue data yet"
            description="Daily revenue will appear here once payments are processed."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
      <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1 uppercase tracking-wider">Revenue Trend</h2>
      <p className="text-xs text-gray-400 dark:text-slate-500 mb-5">Daily completed payments — last 30 days</p>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatShortDate}
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tickFormatter={formatKES}
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            width={42}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#revenueGradient)"
            dot={false}
            activeDot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueChart;
