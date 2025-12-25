/**
 * FinancialTable - Display daily financial data in table format
 * Shows completed, pending, failed payments and revenue per day
 * @param {Array} data - Array of daily financial records from API
 * Each record should have: { date, completed, pending, failed, revenue }
 */
const FinancialTable = ({ data }) => {
  // Handle empty data
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <p className="mt-4 text-gray-500 font-medium">No financial data available</p>
        <p className="mt-1 text-sm text-gray-400">
          Financial records will appear here once payments are processed
        </p>
      </div>
    );
  }

  /**
   * Format amount as Kenyan Shillings
   */
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'KES 0';
    
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount);
  };

  /**
   * Format date string to readable format
   */
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    
    const date = new Date(dateStr);
    
    // Check if date is valid
    if (isNaN(date.getTime())) return 'Invalid Date';
    
    return date.toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      weekday: 'short'
    });
  };

  /**
   * Calculate success rate for a day
   */
  const calculateSuccessRate = (completed, total) => {
    if (!total || total === 0) return 0;
    return Math.round((completed / total) * 100);
  };

  // Sort data by date (most recent first)
  const sortedData = [...data].sort((a, b) => 
    new Date(b.date) - new Date(a.date)
  );

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        {/* Table Header */}
        <thead className="bg-gray-50">
          <tr>
            <th 
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Date
            </th>
            <th 
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Completed
            </th>
            <th 
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Pending
            </th>
            <th 
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Failed
            </th>
            <th 
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Success Rate
            </th>
            <th 
              scope="col"
              className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Revenue
            </th>
          </tr>
        </thead>

        {/* Table Body */}
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedData.map((item, index) => {
            const totalPayments = (item.completed || 0) + (item.pending || 0) + (item.failed || 0);
            const successRate = calculateSuccessRate(item.completed, totalPayments);

            return (
              <tr 
                key={item.date || index} 
                className="hover:bg-gray-50 transition-colors"
              >
                {/* Date Column */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {formatDate(item.date)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {totalPayments} transaction{totalPayments !== 1 ? 's' : ''}
                  </div>
                </td>

                {/* Completed Column */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <svg 
                      className="w-3 h-3 mr-1" 
                      fill="currentColor" 
                      viewBox="0 0 20 20"
                    >
                      <path 
                        fillRule="evenodd" 
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                        clipRule="evenodd" 
                      />
                    </svg>
                    {item.completed || 0}
                  </span>
                </td>

                {/* Pending Column */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    <svg 
                      className="w-3 h-3 mr-1" 
                      fill="currentColor" 
                      viewBox="0 0 20 20"
                    >
                      <path 
                        fillRule="evenodd" 
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" 
                        clipRule="evenodd" 
                      />
                    </svg>
                    {item.pending || 0}
                  </span>
                </td>

                {/* Failed Column */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    <svg 
                      className="w-3 h-3 mr-1" 
                      fill="currentColor" 
                      viewBox="0 0 20 20"
                    >
                      <path 
                        fillRule="evenodd" 
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" 
                        clipRule="evenodd" 
                      />
                    </svg>
                    {item.failed || 0}
                  </span>
                </td>

                {/* Success Rate Column */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <span className={`text-sm font-medium mr-2 ${
                          successRate >= 80 ? 'text-green-600' :
                          successRate >= 50 ? 'text-yellow-600' :
                          'text-red-600'
                        }`}>
                          {successRate}%
                        </span>
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              successRate >= 80 ? 'bg-green-500' :
                              successRate >= 50 ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${successRate}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </td>

                {/* Revenue Column */}
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="text-sm font-semibold text-gray-900">
                    {formatCurrency(item.revenue || 0)}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>

        {/* Table Footer - Totals */}
        <tfoot className="bg-gray-50 border-t-2 border-gray-300">
          <tr>
            <td className="px-6 py-4 whitespace-nowrap">
              <span className="text-sm font-semibold text-gray-900">
                Total ({sortedData.length} days)
              </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <span className="text-sm font-semibold text-green-800">
                {sortedData.reduce((sum, item) => sum + (item.completed || 0), 0)}
              </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <span className="text-sm font-semibold text-yellow-800">
                {sortedData.reduce((sum, item) => sum + (item.pending || 0), 0)}
              </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <span className="text-sm font-semibold text-red-800">
                {sortedData.reduce((sum, item) => sum + (item.failed || 0), 0)}
              </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <span className="text-sm font-medium text-gray-700">
                {/* Overall success rate */}
                {calculateSuccessRate(
                  sortedData.reduce((sum, item) => sum + (item.completed || 0), 0),
                  sortedData.reduce((sum, item) => sum + (item.completed || 0) + (item.pending || 0) + (item.failed || 0), 0)
                )}%
              </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-right">
              <span className="text-sm font-bold text-gray-900">
                {formatCurrency(
                  sortedData.reduce((sum, item) => sum + (item.revenue || 0), 0)
                )}
              </span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default FinancialTable;