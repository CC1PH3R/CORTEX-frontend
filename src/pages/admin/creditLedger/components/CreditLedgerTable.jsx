import { TrendingUp, TrendingDown, Info } from 'lucide-react';

export default function CreditLedgerTable({ transactions }) {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTransactionTypeLabel = (type) => {
    const labels = {
      'PAYMENT_APPLIED': 'Payment Applied',
      'SUBSCRIPTION_CREATED': 'Subscription Created',
      'MANUAL_ADJUSTMENT': 'Manual Adjustment',
      'REFUND': 'Refund'
    };
    return labels[type] || type;
  };

  const getTransactionTypeBadge = (type) => {
    const styles = {
      'PAYMENT_APPLIED': 'bg-green-100 text-green-800',
      'SUBSCRIPTION_CREATED': 'bg-blue-100 text-blue-800',
      'MANUAL_ADJUSTMENT': 'bg-purple-100 text-purple-800',
      'REFUND': 'bg-orange-100 text-orange-800'
    };
    return styles[type] || 'bg-gray-100 text-gray-800';
  };

  if (!transactions || transactions.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
        <Info className="mx-auto mb-4 text-gray-400" size={48} />
        <p className="text-gray-600">No transaction history available</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Transaction History</h3>
        <p className="text-sm text-gray-600 mt-1">Recent credit balance changes</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Description
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                Balance Before
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                Balance After
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {transactions.map((transaction) => (
              <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatDate(transaction.createdAt)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${getTransactionTypeBadge(transaction.type)}`}>
                    {getTransactionTypeLabel(transaction.type)}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {transaction.description || 'No description'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-1">
                    {transaction.amount > 0 ? (
                      <>
                        <TrendingUp size={16} className="text-green-600" />
                        <span className="text-sm font-semibold text-green-600">
                          +{transaction.amount.toFixed(2)}
                        </span>
                      </>
                    ) : (
                      <>
                        <TrendingDown size={16} className="text-red-600" />
                        <span className="text-sm font-semibold text-red-600">
                          {transaction.amount.toFixed(2)}
                        </span>
                      </>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-600">
                  {transaction.balanceBefore.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-gray-900">
                  {transaction.balanceAfter.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}