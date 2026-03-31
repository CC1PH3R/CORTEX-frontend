import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import EmptyState from '../../../../components/ui/EmptyState';
import { BarChart2 } from 'lucide-react';

const formatKES = (value: number) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return String(value);
};

const COLORS = ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5'];

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ value: number; payload: { packageName: string; revenue: number; activeSubscriptions: number } }> }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg px-3 py-2 text-sm">
      <p className="font-medium text-gray-900 dark:text-slate-100 mb-1">{d.packageName}</p>
      <p className="text-emerald-700 font-semibold">KES {d.revenue.toLocaleString('en-KE')}</p>
      <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{d.activeSubscriptions} active subs</p>
    </div>
  );
};

const PackageRevenueChart = ({ data }: { data?: { packageName: string; revenue: number; activeSubscriptions: number }[] }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6 flex flex-col">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-4 uppercase tracking-wider">Revenue by Package</h2>
        <div className="flex-1 flex items-center justify-center py-8">
          <EmptyState
            icon={<BarChart2 size={36} className="text-gray-300" />}
            title="No package data yet"
            description="Package revenue will appear once payments are processed."
          />
        </div>
      </div>
    );
  }

  // Sort descending by revenue, cap at top 8 packages
  const sorted = [...data].sort((a: { revenue: number }, b: { revenue: number }) => b.revenue - a.revenue).slice(0, 8);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
      <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1 uppercase tracking-wider">Revenue by Package</h2>
      <p className="text-xs text-gray-400 dark:text-slate-500 mb-5">Last 30 days · top {sorted.length} packages</p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={sorted}
          layout="vertical"
          margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
          <XAxis
            type="number"
            tickFormatter={formatKES}
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="packageName"
            tick={{ fontSize: 11, fill: '#6b7280' }}
            axisLine={false}
            tickLine={false}
            width={90}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f0fdf4' }} />
          <Bar dataKey="revenue" radius={[0, 4, 4, 0]} maxBarSize={22}>
            {sorted.map((_: unknown, i: number) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PackageRevenueChart;
