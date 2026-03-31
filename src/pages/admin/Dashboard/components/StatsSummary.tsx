import { formatCurrency, formatDate } from '../../../../utils/formatters';

const StatsSummary = ({ summary }: { summary?: { totalRevenue?: number; averageDaily?: number; totalPayments?: number; peakDay?: { revenue: number; date: string } } }) => {
  if (!summary) return null;

  const formatCompactNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toLocaleString();
  };

  return (
    <div className="mb-6">
      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Revenue Card */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/40 dark:to-blue-900/20 p-5 rounded-lg border border-blue-200 dark:border-blue-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wider mb-1">
                Total Revenue
              </p>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-100 mb-1">
                {formatCurrency(summary.totalRevenue || 0, 'KES', 0)}
              </p>
              <p className="text-xs text-blue-700 dark:text-blue-400">
                Last 30 days
              </p>
            </div>
            <div className="ml-3 p-2 bg-blue-200 dark:bg-blue-800 rounded-lg">
              <svg className="w-6 h-6 text-blue-700 dark:text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Daily Average Card */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/40 dark:to-green-900/20 p-5 rounded-lg border border-green-200 dark:border-green-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-xs text-green-600 dark:text-green-400 font-semibold uppercase tracking-wider mb-1">
                Daily Average
              </p>
              <p className="text-2xl font-bold text-green-900 dark:text-green-100 mb-1">
                {formatCurrency(summary.averageDaily || 0, 'KES', 0)}
              </p>
              <p className="text-xs text-green-700 dark:text-green-400">
                Per day revenue
              </p>
            </div>
            <div className="ml-3 p-2 bg-green-200 dark:bg-green-800 rounded-lg">
              <svg className="w-6 h-6 text-green-700 dark:text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Payments Card */}
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/40 dark:to-purple-900/20 p-5 rounded-lg border border-purple-200 dark:border-purple-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-xs text-purple-600 dark:text-purple-400 font-semibold uppercase tracking-wider mb-1">
                Total Payments
              </p>
              <p className="text-2xl font-bold text-purple-900 dark:text-purple-100 mb-1">
                {formatCompactNumber(summary.totalPayments || 0)}
              </p>
              <p className="text-xs text-purple-700 dark:text-purple-400">
                Transactions processed
              </p>
            </div>
            <div className="ml-3 p-2 bg-purple-200 dark:bg-purple-800 rounded-lg">
              <svg className="w-6 h-6 text-purple-700 dark:text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Peak Day Card */}
        <div className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/40 dark:to-amber-900/20 p-5 rounded-lg border border-amber-200 dark:border-amber-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold uppercase tracking-wider mb-1">
                Peak Day
              </p>
              <p className="text-2xl font-bold text-amber-900 dark:text-amber-100 mb-1">
                {summary.peakDay ? formatCurrency(summary.peakDay.revenue, 'KES', 0) : 'N/A'}
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-400">
                {summary.peakDay ? formatDate(summary.peakDay.date, 'short') : 'No data'}
              </p>
            </div>
            <div className="ml-3 p-2 bg-amber-200 dark:bg-amber-800 rounded-lg">
              <svg className="w-6 h-6 text-amber-700 dark:text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Insights Bar */}
      {(summary.totalPayments ?? 0) > 0 && (
        <div className="mt-4 p-4 bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700 rounded-lg">
          <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
            
            {/* Average Transaction Value */}
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-2 text-gray-500 dark:text-slate-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
              </svg>
              <span className="text-gray-600 dark:text-slate-400 mr-2">Avg. Transaction:</span>
              <span className="font-semibold text-gray-900 dark:text-slate-100">
                {formatCurrency((summary.totalRevenue || 0) / (summary.totalPayments || 1), 'KES', 0)}
              </span>
            </div>

            {/* Projected Monthly */}
            {(summary.averageDaily ?? 0) > 0 && (
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-2 text-gray-500 dark:text-slate-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                </svg>
                <span className="text-gray-600 dark:text-slate-400 mr-2">Projected Monthly:</span>
                <span className="font-semibold text-gray-900 dark:text-slate-100">
                  {formatCurrency((summary.averageDaily || 0) * 30, 'KES', 0)}
                </span>
              </div>
            )}

            {/* Peak Day Performance */}
            {summary.peakDay && (summary.averageDaily ?? 0) > 0 && (
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-2 text-gray-500 dark:text-slate-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
                </svg>
                <span className="text-gray-600 dark:text-slate-400 mr-2">Peak vs Average:</span>
                <span className="font-semibold text-green-600">
                  +{Math.round(((summary.peakDay.revenue / (summary.averageDaily ?? 1)) - 1) * 100)}%
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StatsSummary;
