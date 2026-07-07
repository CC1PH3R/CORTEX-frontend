import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';
import EmptyState from '../../../../components/ui/EmptyState';
import { Card, CardHeader, CardBody } from '../../../../components/ui/Card';
import { formatDate, formatCurrency, formatCompactNumber } from '@/utils';

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; payload: Record<string, unknown> }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  const revenue = payload[0].value;
  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg px-3 py-2 text-sm">
      <p className="text-gray-500 dark:text-slate-400 text-xs mb-1">{formatDate(label ?? '', 'chart')}</p>
      <p className="font-semibold text-sky-700 dark:text-sky-400">
        {formatCurrency(revenue, 'KSH', 0)}
      </p>
    </div>
  );
};

const ChartHeader = () => (
  <CardHeader className="border-b-0 pb-0">
    <div className="flex items-center gap-3">
      <div className="p-2 bg-sky-50 dark:bg-sky-900/30 rounded-lg">
        <TrendingUp className="h-5 w-5 text-sky-600 dark:text-sky-400" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wider">
          Revenue Trend
        </h3>
        <p className="text-xs text-gray-400 dark:text-slate-500">Daily completed payments — last 30 days</p>
      </div>
    </div>
  </CardHeader>
);

const RevenueChart = ({ data }: { data?: { date: string; revenue: number }[] }) => {
  if (!data || data.length === 0) {
    return (
      <Card className="shadow-none h-full">
        <ChartHeader />
        <CardBody className="pt-2">
          <div className="flex items-center justify-center py-8">
            <EmptyState
              icon={<TrendingUp size={36} className="text-gray-300" />}
              title="No revenue data yet"
              description="Daily revenue will appear here once payments are processed."
            />
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card className="shadow-none h-full">
      <ChartHeader />
      <CardBody className="pt-2">
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="adminRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(dateStr) => formatDate(dateStr, 'chart')}
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tickFormatter={formatCompactNumber}
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
              width={42}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#0ea5e9"
              strokeWidth={2}
              fill="url(#adminRevenueGradient)"
              dot={false}
              activeDot={{ r: 4, fill: '#0ea5e9', strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardBody>
    </Card>
  );
};

export default RevenueChart;
