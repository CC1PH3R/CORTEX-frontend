import { TrendingUp, TrendingDown, DollarSign, Users, Calendar } from 'lucide-react';

const BillingSummaryCard = ({ summary }) => {
  if (!summary) return null;

  const { totalBilled, monthsTracked, avgClientsPerMonth, trend } = summary;

  const hasTrend = trend && trend.clientChange !== 0;
  const isPositiveTrend = hasTrend && trend.clientChange > 0;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-6">Billing Summary</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Total Billed */}
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
          <div className="flex items-center gap-2 text-sm text-blue-600 mb-2">
            <DollarSign size={16} />
            Total Billed
          </div>
          <p className="text-2xl font-bold text-blue-700">KES {totalBilled.toLocaleString()}</p>
          <p className="text-xs text-blue-600 mt-1">All-time</p>
        </div>

        {/* Months Tracked */}
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Calendar size={16} />
            Months Tracked
          </div>
          <p className="text-2xl font-bold text-gray-700">{monthsTracked}</p>
          <p className="text-xs text-gray-600 mt-1">Billing cycles</p>
        </div>

        {/* Average Clients */}
        <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
          <div className="flex items-center gap-2 text-sm text-purple-600 mb-2">
            <Users size={16} />
            Avg. Clients
          </div>
          <p className="text-2xl font-bold text-purple-700">{avgClientsPerMonth}</p>
          <p className="text-xs text-purple-600 mt-1">Per month</p>
        </div>
      </div>

      {/* Trend */}
      {hasTrend && (
        <div className={`p-4 rounded-lg border ${
          isPositiveTrend 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {isPositiveTrend ? (
              <TrendingUp size={18} className="text-green-600" />
            ) : (
              <TrendingDown size={18} className="text-red-600" />
            )}
            <div className="flex-1">
              <p className={`text-sm font-medium ${
                isPositiveTrend ? 'text-green-700' : 'text-red-700'
              }`}>
                {isPositiveTrend ? 'Growth' : 'Decline'} vs Last Month
              </p>
              <p className={`text-xs mt-1 ${
                isPositiveTrend ? 'text-green-600' : 'text-red-600'
              }`}>
                {isPositiveTrend ? '+' : ''}{trend.clientChange} clients • 
                {isPositiveTrend ? '+' : ''}KES {trend.amountChange}
              </p>
            </div>
          </div>
        </div>
      )}

      {!hasTrend && monthsTracked === 0 && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-600 text-center">
            No billing history yet. Check back after your first month!
          </p>
        </div>
      )}
    </div>
  );
};

export default BillingSummaryCard;