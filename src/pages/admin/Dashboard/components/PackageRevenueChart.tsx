import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { BarChart2 } from 'lucide-react';
import EmptyState from '../../../../components/ui/EmptyState';
import { Card, CardHeader, CardBody } from '../../../../components/ui/Card';

const formatKES = (value: number) => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return String(value);
};

const COLORS = ['#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd', '#e0f2fe'];

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ value: number; payload: { packageName: string; revenue: number; activeSubscriptions: number } }> }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg px-3 py-2 text-sm">
      <p className="font-medium text-gray-900 dark:text-slate-100 mb-1">{d.packageName}</p>
      <p className="text-sky-700 dark:text-sky-400 font-semibold">KES {d.revenue.toLocaleString('en-KE')}</p>
      <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{d.activeSubscriptions} active subs</p>
    </div>
  );
};

const ChartHeader = ({ packageCount }: { packageCount?: number }) => (
  <CardHeader className="border-b-0 pb-0">
    <div className="flex items-center gap-3">
      <div className="p-2 bg-sky-50 dark:bg-sky-900/30 rounded-lg">
        <BarChart2 className="h-5 w-5 text-sky-600 dark:text-sky-400" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wider">
          Revenue by Package
        </h3>
        <p className="text-xs text-gray-400 dark:text-slate-500">
          {packageCount ? `Last 30 days · top ${packageCount} packages` : 'Last 30 days'}
        </p>
      </div>
    </div>
  </CardHeader>
);

const PackageRevenueChart = ({ data }: { data?: { packageName: string; revenue: number; activeSubscriptions: number }[] }) => {
  if (!data || data.length === 0) {
    return (
      <Card className="shadow-none h-full">
        <ChartHeader />
        <CardBody className="pt-2">
          <div className="flex items-center justify-center py-8">
            <EmptyState
              icon={<BarChart2 size={36} className="text-gray-300" />}
              title="No package data yet"
              description="Package revenue will appear once payments are processed."
            />
          </div>
        </CardBody>
      </Card>
    );
  }

  const sorted = [...data].sort((a, b) => b.revenue - a.revenue).slice(0, 8);

  return (
    <Card className="shadow-none h-full">
      <ChartHeader packageCount={sorted.length} />
      <CardBody className="pt-2">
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
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f0f9ff' }} />
            <Bar dataKey="revenue" radius={[0, 4, 4, 0]} maxBarSize={22}>
              {sorted.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardBody>
    </Card>
  );
};

export default PackageRevenueChart;
