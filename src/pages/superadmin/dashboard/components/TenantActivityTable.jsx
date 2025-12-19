import { useNavigate } from 'react-router-dom';
import { ExternalLink, TrendingUp, TrendingDown } from 'lucide-react';

const TenantActivityTable = ({ tenants }) => {
  const navigate = useNavigate();

  if (!tenants || tenants.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No tenant data available</p>
      </div>
    );
  }

  // Status badge styles
  const getStatusBadge = (status) => {
    const styles = {
      ACTIVE: 'bg-green-100 text-green-700',
      SUSPENDED: 'bg-yellow-100 text-yellow-700',
      CANCELLED: 'bg-red-100 text-red-700'
    };

    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-700'}`}>
        {status}
      </span>
    );
  };

  // Calculate revenue trend (if available)
  const getRevenueTrend = (current, previous) => {
    if (!previous || previous === 0) return null;
    const change = ((current - previous) / previous) * 100;
    return change.toFixed(1);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
              Tenant
            </th>
            <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
              Status
            </th>
            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
              Active Clients
            </th>
            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
              Price/Client
            </th>
            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
              Monthly Revenue
            </th>
            <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {tenants.slice(0, 10).map((tenant) => {
            const trend = getRevenueTrend(tenant.monthlyAmount, tenant.previousMonthAmount);
            
            return (
              <tr 
                key={tenant.tenantId}
                className="hover:bg-gray-50 transition-colors"
              >
                {/* Tenant Name */}
                <td className="py-3 px-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-800">
                      {tenant.tenantName}
                    </span>
                    <span className="text-xs text-gray-500">
                      ID: {tenant.tenantId}
                    </span>
                  </div>
                </td>

                {/* Status */}
                <td className="py-3 px-4 text-center">
                  {getStatusBadge(tenant.status)}
                </td>

                {/* Active Clients */}
                <td className="py-3 px-4 text-right">
                  <span className="text-sm text-gray-800 font-medium">
                    {tenant.activeClients.toLocaleString()}
                  </span>
                </td>

                {/* Price Per Client */}
                <td className="py-3 px-4 text-right">
                  <span className="text-sm text-gray-800">
                    KES {tenant.pricePerClient.toLocaleString()}
                  </span>
                </td>

                {/* Monthly Revenue */}
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <span className="text-sm font-medium text-gray-800">
                      KES {tenant.monthlyAmount.toLocaleString()}
                    </span>
                    
                    {/* Trend Indicator */}
                    {trend && (
                      <div className={`flex items-center gap-1 text-xs ${
                        parseFloat(trend) > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {parseFloat(trend) > 0 ? (
                          <TrendingUp size={14} />
                        ) : (
                          <TrendingDown size={14} />
                        )}
                        <span>{Math.abs(trend)}%</span>
                      </div>
                    )}
                  </div>
                </td>

                {/* Actions */}
                <td className="py-3 px-4 text-center">
                  <button
                    onClick={() => navigate(`/superadmin/tenants/${tenant.tenantId}`)}
                    className="inline-flex items-center gap-1 text-sm text-green-600 hover:text-green-700 font-medium"
                  >
                    View
                    <ExternalLink size={14} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Show more indicator if there are more tenants */}
      {tenants.length > 10 && (
        <div className="text-center py-4 border-t border-gray-200">
          <button
            onClick={() => navigate('/superadmin/tenants')}
            className="text-sm text-green-600 hover:text-green-700 font-medium"
          >
            View all {tenants.length} tenants →
          </button>
        </div>
      )}
    </div>
  );
};

export default TenantActivityTable;