import { Eye } from 'lucide-react';

const TenantRevenueTable = ({ tenants, onViewDetails }) => {
  const sortedTenants = [...tenants].sort((a, b) => b.monthlyAmount - a.monthlyAmount);

  const totalRevenue = tenants.reduce((sum, tenant) => sum + tenant.monthlyAmount, 0);

  const getStatusBadge = (status) => {
    const statusConfig = {
      ACTIVE: 'bg-green-100 text-green-700',
      SUSPENDED: 'bg-yellow-100 text-yellow-700',
      CANCELLED: 'bg-red-100 text-red-700'
    };

    return (
      <span className={`px-2 py-1 rounded-md text-xs font-medium ${statusConfig[status] || statusConfig.ACTIVE}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Tenant Revenue Breakdown</h2>
        <p className="text-sm text-gray-600 mt-1">Monthly revenue by tenant</p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tenant
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Active Clients
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Price/Client
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Monthly Revenue
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sortedTenants.map((tenant) => (
              <tr key={tenant.tenantId} className="hover:bg-gray-50 transition-colors">
                {/* Tenant Name & ID */}
                <td className="px-6 py-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{tenant.tenantName}</p>
                    <p className="text-xs text-gray-500">ID: {tenant.tenantId}</p>
                  </div>
                </td>

                {/* Status Badge */}
                <td className="px-6 py-4 text-center">
                  {getStatusBadge(tenant.status)}
                </td>

                {/* Active Clients */}
                <td className="px-6 py-4 text-right text-sm text-gray-900">
                  {tenant.activeClients.toLocaleString()}
                </td>

                {/* Price per Client */}
                <td className="px-6 py-4 text-right text-sm text-gray-600">
                  KSH {tenant.pricePerClient.toLocaleString()}
                </td>

                {/* Monthly Revenue - Bold */}
                <td className="px-6 py-4 text-right">
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      KSH {tenant.monthlyAmount.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {tenant.activeClients} × {tenant.pricePerClient}
                    </p>
                  </div>
                </td>

                {/* Actions */}
                <td className="px-6 py-4 text-center">
                  <button
                    onClick={() => onViewDetails(tenant)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-green-600 hover:text-green-700 hover:bg-green-50 rounded-md transition-colors"
                  >
                    <Eye size={16} />
                    Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>

          {/* Footer with Total */}
          <tfoot className="bg-gray-50 border-t-2 border-gray-300">
            <tr>
              <td colSpan="4" className="px-6 py-4 text-sm font-semibold text-gray-900">
                Total Monthly Revenue
              </td>
              <td className="px-6 py-4 text-right text-lg font-bold text-green-600">
                KSH {totalRevenue.toLocaleString()}
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Empty State */}
      {tenants.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-sm">No tenants found</p>
        </div>
      )}
    </div>
  );
};

export default TenantRevenueTable;