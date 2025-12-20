import { TrendingUp } from 'lucide-react';

const TenantGrowthChart = ({ data }) => {
  if (!data || data.length === 0) {
    return null;
  }

  // Group by month and count
  const monthlyData = data.reduce((acc, item) => {
    const date = new Date(item.createdAt);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    acc[monthKey] = (acc[monthKey] || 0) + item._count;
    return acc;
  }, {});

  // Convert to array and sort
  const chartData = Object.entries(monthlyData)
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6); // Last 6 months

  const maxCount = Math.max(...chartData.map(d => d.count), 1);

  // Format month label
  const formatMonth = (monthStr) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp size={20} className="text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">Tenant Growth</h3>
        </div>
        <span className="text-sm text-gray-600">Last 6 months</span>
      </div>

      <div className="flex items-end justify-between h-64 gap-4">
        {chartData.map((item, index) => {
          const height = (item.count / maxCount) * 100;
          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-2">
              {/* Bar */}
              <div className="w-full flex flex-col justify-end h-48">
                <div
                  className="w-full bg-gradient-to-t from-green-600 to-green-400 rounded-t-lg transition-all duration-500 hover:from-green-700 hover:to-green-500 cursor-pointer relative group"
                  style={{ height: `${height}%`, minHeight: item.count > 0 ? '4px' : '0' }}
                >
                  {/* Tooltip */}
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {item.count} tenant{item.count !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>

              {/* Count Label */}
              <div className="text-center">
                <div className="text-sm font-medium text-gray-900">{item.count}</div>
                <div className="text-xs text-gray-500">{formatMonth(item.month)}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Total new tenants (6 months)</span>
          <span className="font-semibold text-gray-900">
            {chartData.reduce((sum, item) => sum + item.count, 0)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default TenantGrowthChart;