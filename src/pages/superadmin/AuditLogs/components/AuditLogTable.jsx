import { useState } from 'react';
import { CheckCircle, XCircle, Eye } from 'lucide-react';
import AuditLogDetailModal from './AuditLogDetailModal';

const AuditLogTable = ({ logs, loading }) => {
  const [selectedLog, setSelectedLog] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Get event type badge color
  const getEventTypeBadge = (eventType) => {
    const typeColors = {
      LOGIN_SUCCESS: 'bg-green-100 text-green-700',
      LOGIN_FAILED: 'bg-red-100 text-red-700',
      LOGOUT: 'bg-gray-100 text-gray-700',
      TENANT_CREATED: 'bg-blue-100 text-blue-700',
      TENANT_UPDATED: 'bg-blue-100 text-blue-700',
      TENANT_DELETED: 'bg-red-100 text-red-700',
      USER_CREATED: 'bg-purple-100 text-purple-700',
      USER_UPDATED: 'bg-purple-100 text-purple-700',
      USER_DELETED: 'bg-red-100 text-red-700',
      CREDENTIALS_UPDATED: 'bg-yellow-100 text-yellow-700',
      SYSTEM_ACCESS: 'bg-indigo-100 text-indigo-700'
    };

    return typeColors[eventType] || 'bg-gray-100 text-gray-700';
  };

  // Format event type for display
  const formatEventType = (eventType) => {
    return eventType
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  const handleViewDetails = (log) => {
    setSelectedLog(log);
    setShowDetailModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailModal(false);
    setSelectedLog(null);
  };

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User / Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tenant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  IP Address
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {logs.map((log) => (
                <tr 
                  key={log.id} 
                  className={`hover:bg-gray-50 transition-colors ${
                    !log.success ? 'bg-red-50' : ''
                  }`}
                >
                  {/* Timestamp */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatTimestamp(log.createdAt)}
                  </td>

                  {/* Event Type */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-md text-xs font-medium ${getEventTypeBadge(log.eventType)}`}>
                      {formatEventType(log.eventType)}
                    </span>
                  </td>

                  {/* User / Email */}
                  <td className="px-6 py-4">
                    <div>
                      {log.user ? (
                        <>
                          <div className="text-sm font-medium text-gray-900">
                            {log.user.username}
                          </div>
                          <div className="text-xs text-gray-500">
                            {log.user.email}
                          </div>
                        </>
                      ) : log.email ? (
                        <div className="text-sm text-gray-700">{log.email}</div>
                      ) : (
                        <span className="text-sm text-gray-400">N/A</span>
                      )}
                    </div>
                  </td>

                  {/* Tenant */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    {log.tenant ? (
                      <div>
                        <div className="text-sm text-gray-900">{log.tenant.displayName}</div>
                        <div className="text-xs text-gray-500">ID: {log.tenantId}</div>
                      </div>
                    ) : log.tenantId ? (
                      <div className="text-sm text-gray-700">Tenant {log.tenantId}</div>
                    ) : (
                      <span className="text-sm text-gray-400">Platform</span>
                    )}
                  </td>

                  {/* IP Address */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {log.ipAddress}
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    {log.success ? (
                      <CheckCircle size={20} className="inline text-green-600" />
                    ) : (
                      <XCircle size={20} className="inline text-red-600" />
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <button
                      onClick={() => handleViewDetails(log)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-sm font-medium text-green-600 hover:text-green-700 hover:bg-green-50 rounded-md transition-colors"
                      title="View details"
                    >
                      <Eye size={16} />
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Loading overlay */}
        {loading && logs.length > 0 && (
          <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedLog && (
        <AuditLogDetailModal
          log={selectedLog}
          onClose={handleCloseModal}
        />
      )}
    </>
  );
};

export default AuditLogTable;