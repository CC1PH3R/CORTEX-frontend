import { Calendar, Users, DollarSign } from 'lucide-react';
import EmptyState from '../../../../components/ui/EmptyState';
import { formatDate } from '../../../../utils/formatters';

const BillingHistoryTable = ({ history, loading }: { history?: { id: number; period: string; startDate: string; endDate: string; activeClients: number; pricePerClient: number; totalAmount: number; finalizedAt: string }[]; loading?: boolean }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
        <div className="h-5 bg-gray-200 rounded w-36 mb-4" />
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="h-10 bg-gray-100 rounded" />)}
        </div>
      </div>
    );
  }

  if (!history || history.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Billing History</h2>
        <EmptyState
          icon={<Calendar size={40} className="text-gray-300" />}
          title="No billing history"
          description="History will appear after your first billing cycle is finalized."
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Billing History</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Period
              </th>
              <th className="text-center py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Active Clients
              </th>
              <th className="text-center py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Price/Client
              </th>
              <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Total Amount
              </th>
              <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Finalized
              </th>
            </tr>
          </thead>
          <tbody>
            {history.map((cycle) => (
              <tr key={cycle.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                {/* Period */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <Calendar size={16} className="text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{cycle.period}</p>
                      <p className="text-xs text-gray-500">
                        {formatDate(cycle.startDate)} – {formatDate(cycle.endDate)}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Active Clients */}
                <td className="py-4 px-4 text-center">
                  <div className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 rounded text-blue-700">
                    <Users size={14} />
                    <span className="text-sm font-medium">{cycle.activeClients}</span>
                  </div>
                </td>

                {/* Price Per Client */}
                <td className="py-4 px-4 text-center">
                  <span className="text-sm text-gray-700">KES {cycle.pricePerClient}</span>
                </td>

                {/* Total Amount */}
                <td className="py-4 px-4 text-right">
                  <div className="inline-flex items-center gap-1 px-3 py-1 bg-green-50 rounded-lg">
                    <DollarSign size={14} className="text-green-600" />
                    <span className="text-sm font-semibold text-green-700">
                      {cycle.totalAmount.toLocaleString()}
                    </span>
                  </div>
                </td>

                {/* Finalized Date */}
                <td className="py-4 px-4 text-right">
                  <span className="text-xs text-gray-500">
                    {new Date(cycle.finalizedAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary Footer */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-600">
            Showing <span className="font-medium text-gray-900">{history.length}</span> billing cycle{history.length !== 1 ? 's' : ''}
          </span>
          <span className="text-gray-600">
            Total: <span className="font-semibold text-gray-900">
              KES {history.reduce((sum: number, cycle: { totalAmount: number }) => sum + cycle.totalAmount, 0).toLocaleString()}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default BillingHistoryTable;
