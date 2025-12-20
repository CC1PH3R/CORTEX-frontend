import { useState, useEffect } from 'react';
import { X, Calendar, TrendingUp, Users } from 'lucide-react';
import { billingService } from '../../../../services/superadmin';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';

const TenantBillingModal = ({ tenant, onClose }) => {
  const [detailedBilling, setDetailedBilling] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTenantBilling();
  }, [tenant.tenantId]);

  const loadTenantBilling = async () => {
    setLoading(true);
    const result = await billingService.getTenantBilling(tenant.tenantId);
    
    if (result.success) {
      setDetailedBilling(result.data);
    } else {
      toast.error(result.error || 'Failed to load tenant billing details');
    }
    setLoading(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{tenant.tenantName}</h2>
            <p className="text-sm text-gray-600 mt-1">Billing Details & History</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-88px)]">
          {loading ? (
            <LoadingSpinner size="md" text="Loading billing details..." />
          ) : detailedBilling ? (
            <div className="space-y-6">
              {/* Current Month Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-blue-600 mb-2">
                    <Users size={20} />
                    <span className="text-xs font-medium uppercase">Active Clients</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {detailedBilling.currentMonth.activeClients}
                  </p>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-600 mb-2">
                    <TrendingUp size={20} />
                    <span className="text-xs font-medium uppercase">Price per Client</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    KSH {detailedBilling.tenant.pricePerClient}
                  </p>
                </div>

                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-purple-600 mb-2">
                    <Calendar size={20} />
                    <span className="text-xs font-medium uppercase">Estimated Revenue</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    KSH {detailedBilling.currentMonth.estimatedRevenue.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Billing History */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Billing History</h3>
                {detailedBilling.history && detailedBilling.history.length > 0 ? (
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Period
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            Active Clients
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            Price/Client
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            Total Amount
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {detailedBilling.history.map((cycle) => (
                          <tr key={cycle.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-900">
                              {formatDate(cycle.startDate)} - {formatDate(cycle.endDate)}
                            </td>
                            <td className="px-4 py-3 text-sm text-right text-gray-900">
                              {cycle.activeClients}
                            </td>
                            <td className="px-4 py-3 text-sm text-right text-gray-600">
                              KSH {cycle.pricePerClient}
                            </td>
                            <td className="px-4 py-3 text-sm text-right font-semibold text-gray-900">
                              KSH {cycle.totalAmount.toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                                cycle.status === 'FINALIZED' 
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {cycle.status === 'FINALIZED' ? 'Finalized' : 'Active'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
                    <Calendar size={40} className="mx-auto mb-2 text-gray-400" />
                    <p>No billing history available</p>
                  </div>
                )}
              </div>

              {/* Info Note */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <span className="font-medium">Note:</span> Billing cycles are finalized on the 1st of each month at 00:05 AM.
                  Current month revenue is an estimate based on active clients as of today.
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>Failed to load billing details</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TenantBillingModal;