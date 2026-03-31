import { TrendingUp } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Card, CardHeader, CardBody } from '../../../../components/ui/Card';

type GrowthItem = { createdAt: string; _count: number };

const TenantGrowthChart = ({ data }: { data?: GrowthItem[] }) => {
  if (!data || data.length === 0) return null;

  // Group by month and count
  const monthlyData = data.reduce((acc: Record<string, number>, item) => {
    const date = new Date(item.createdAt);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    acc[monthKey] = (acc[monthKey] || 0) + item._count;
    return acc;
  }, {});

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    return new Date(Number(year), Number(month) - 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  };

  const chartData = Object.entries(monthlyData)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, count]) => ({ month: formatMonth(month), count }));

  const totalNew = chartData.reduce((sum: number, d) => sum + d.count, 0);

  return (
    <Card>
      <CardHeader
        title="Tenant Growth"
        icon={<TrendingUp size={20} className="text-green-600" />}
        action={<span className="text-sm text-gray-600 dark:text-slate-400">Last 6 months</span>}
      />
      <CardBody>
        <ResponsiveContainer width="100%" height={256}>
          <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(value) => [value, 'New Tenants']}
              contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
            />
            <Bar dataKey="count" fill="#16a34a" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700 flex items-center justify-between text-sm">
          <span className="text-gray-600 dark:text-slate-400">Total new tenants (6 months)</span>
          <span className="font-semibold text-gray-900 dark:text-slate-100">{totalNew}</span>
        </div>
      </CardBody>
    </Card>
  );
};

export default TenantGrowthChart;
