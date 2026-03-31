import { TrendingUp, TrendingDown, DollarSign, Users, Calendar } from 'lucide-react';
import { StatCard } from '../../../../components/ui/Card';

const BillingSummaryCard = ({ summary, loading }: { summary?: { totalBilled: number; monthsTracked: number; avgClientsPerMonth: number; trend?: { clientChange: number; amountChange: number } }; loading?: boolean }) => {
  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6 animate-pulse">
        <div className="h-5 bg-gray-200 dark:bg-slate-600 rounded w-36 mb-6" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <div key={i} className="h-24 bg-gray-100 dark:bg-slate-700 rounded-lg" />)}
        </div>
      </div>
    );
  }

  if (!summary) return null;

  const { totalBilled, monthsTracked, avgClientsPerMonth, trend } = summary;

  const hasTrend = trend && trend.clientChange !== 0;
  const isPositiveTrend = hasTrend && trend.clientChange > 0;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200 mb-6">Billing Summary</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Total Billed"
          value={`KES ${totalBilled.toLocaleString()}`}
          subLabel="All-time"
          color="blue"
          icon={<DollarSign className="w-4 h-4" />}
        />
        <StatCard
          label="Months Tracked"
          value={monthsTracked}
          subLabel="Billing cycles"
          color="gray"
          icon={<Calendar className="w-4 h-4" />}
        />
        <StatCard
          label="Avg. Clients"
          value={avgClientsPerMonth}
          subLabel="Per month"
          color="purple"
          icon={<Users className="w-4 h-4" />}
        />
      </div>

      {/* Trend */}
      {hasTrend && (
        <div className={`p-4 rounded-lg border ${
          isPositiveTrend 
            ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
            : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
        }`}>
          <div className="flex items-center gap-2">
            {isPositiveTrend ? (
              <TrendingUp size={18} className="text-green-600 dark:text-green-400" />
            ) : (
              <TrendingDown size={18} className="text-red-600 dark:text-red-400" />
            )}
            <div className="flex-1">
              <p className={`text-sm font-medium ${
                isPositiveTrend ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'
              }`}>
                {isPositiveTrend ? 'Growth' : 'Decline'} vs Last Month
              </p>
              <p className={`text-xs mt-1 ${
                isPositiveTrend ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {isPositiveTrend ? '+' : ''}{trend.clientChange} clients • 
                {isPositiveTrend ? '+' : ''}KES {trend.amountChange}
              </p>
            </div>
          </div>
        </div>
      )}

      {!hasTrend && monthsTracked === 0 && (
        <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700">
          <p className="text-sm text-gray-600 dark:text-slate-400 text-center">
            No billing history yet. Check back after your first month!
          </p>
        </div>
      )}
    </div>
  );
};

export default BillingSummaryCard;
