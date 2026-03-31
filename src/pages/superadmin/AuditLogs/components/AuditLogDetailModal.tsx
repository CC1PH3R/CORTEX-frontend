import { Calendar, User, MapPin, Monitor, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { Modal, ModalHeader, ModalBody } from '../../../../components/ui/Modal';
import type { AuditLog } from '../../../../types/models';

type AuditLogWithRelations = AuditLog & {
  user?: { username: string; email: string; id: number } | null;
  tenant?: { displayName: string; id: number } | null;
};

const AuditLogDetailModal = ({ log, onClose }: { log: AuditLogWithRelations; onClose: () => void }) => {
  // Format timestamp with full details
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short'
    });
  };

  // Format event type
  const formatEventType = (eventType: string) => {
    return eventType
      .split('_')
      .map((word: string) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  // Format metadata for display
  const formatMetadata = (metadata: Record<string, unknown> | string | null) => {
    if (!metadata) return null;
    
    try {
      const parsed = typeof metadata === 'string' ? JSON.parse(metadata) : metadata;
      return JSON.stringify(parsed, null, 2);
    } catch {
      return JSON.stringify(metadata, null, 2);
    }
  };

  return (
    <Modal isOpen={!!log} onClose={onClose} size="lg">
      {/* Header */}
      <ModalHeader>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 flex items-center gap-2">
              {log.success ? (
                <CheckCircle size={24} className="text-green-600" />
              ) : (
                <XCircle size={24} className="text-red-600" />
              )}
              Audit Log Details
            </h2>
            <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">Log ID: {log.id}</p>
          </div>
      </ModalHeader>

      {/* Content */}
      <ModalBody>
          <div className="space-y-6">
            {/* Status Banner */}
            <div className={`rounded-lg p-4 ${
              log.success 
                ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' 
                : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
            }`}>
              <div className="flex items-start gap-3">
                {log.success ? (
                  <CheckCircle size={20} className="text-green-600 mt-0.5" />
                ) : (
                  <XCircle size={20} className="text-red-600 mt-0.5" />
                )}
                <div className="flex-1">
                  <h3 className={`font-semibold ${
                    log.success ? 'text-green-900 dark:text-green-300' : 'text-red-900 dark:text-red-300'
                  }`}>
                    {log.success ? 'Success' : 'Failed'}
                  </h3>
                  {!log.success && log.errorMessage && (
                    <p className="text-sm text-red-800 dark:text-red-400 mt-1">{log.errorMessage}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Event Information */}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-3 flex items-center gap-2">
                <AlertCircle size={18} className="text-green-600" />
                Event Information
              </h3>
              <div className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-4 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-600 dark:text-slate-400 block mb-1">Event Type</label>
                    <div className="text-sm font-medium text-gray-900 dark:text-slate-100">
                      {formatEventType(log.eventType)}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 dark:text-slate-400 block mb-1">Timestamp</label>
                    <div className="text-sm text-gray-900 dark:text-slate-100">
                      {formatTimestamp(log.createdAt)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* User Information */}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-3 flex items-center gap-2">
                <User size={18} className="text-green-600" />
                User Information
              </h3>
              <div className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-4 space-y-3">
                {log.user ? (
                  <>
                    <div>
                      <label className="text-xs font-medium text-gray-600 dark:text-slate-400 block mb-1">Username</label>
                      <div className="text-sm font-medium text-gray-900 dark:text-slate-100">{log.user.username}</div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 dark:text-slate-400 block mb-1">Email</label>
                      <div className="text-sm text-gray-900 dark:text-slate-100">{log.user.email}</div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 dark:text-slate-400 block mb-1">User ID</label>
                      <div className="text-sm text-gray-900 dark:text-slate-100">{log.userId}</div>
                    </div>
                  </>
                ) : log.email ? (
                  <div>
                    <label className="text-xs font-medium text-gray-600 dark:text-slate-400 block mb-1">Email (Unauthenticated)</label>
                    <div className="text-sm text-gray-900 dark:text-slate-100">{log.email}</div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-slate-400">No user information available</p>
                )}
              </div>
            </div>

            {/* Tenant Information */}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-3 flex items-center gap-2">
                <Calendar size={18} className="text-green-600" />
                Tenant Information
              </h3>
              <div className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-4 space-y-3">
                {log.tenant ? (
                  <>
                    <div>
                      <label className="text-xs font-medium text-gray-600 dark:text-slate-400 block mb-1">Tenant Name</label>
                      <div className="text-sm font-medium text-gray-900 dark:text-slate-100">{log.tenant.displayName}</div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 dark:text-slate-400 block mb-1">Tenant ID</label>
                      <div className="text-sm text-gray-900 dark:text-slate-100">{log.tenantId}</div>
                    </div>
                  </>
                ) : log.tenantId ? (
                  <div>
                    <label className="text-xs font-medium text-gray-600 dark:text-slate-400 block mb-1">Tenant ID</label>
                    <div className="text-sm text-gray-900 dark:text-slate-100">{log.tenantId}</div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-slate-400">Platform-level action (no tenant)</p>
                )}
              </div>
            </div>

            {/* Connection Information */}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-3 flex items-center gap-2">
                <MapPin size={18} className="text-green-600" />
                Connection Information
              </h3>
              <div className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-4 space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-slate-400 block mb-1">IP Address</label>
                  <div className="text-sm font-mono text-gray-900 dark:text-slate-100">{log.ipAddress}</div>
                </div>
                {log.userAgent && (
                  <div>
                    <label className="text-xs font-medium text-gray-600 dark:text-slate-400 block mb-1">User Agent</label>
                    <div className="text-sm text-gray-900 dark:text-slate-100 break-all">{log.userAgent}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Additional Metadata */}
            {log.metadata && (
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-3 flex items-center gap-2">
                  <Monitor size={18} className="text-green-600" />
                  Additional Metadata
                </h3>
                <div className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-4">
                  <pre className="text-xs text-gray-700 dark:text-slate-300 whitespace-pre-wrap font-mono overflow-x-auto">
                    {formatMetadata(log.metadata)}
                  </pre>
                </div>
              </div>
            )}
          </div>
      </ModalBody>
    </Modal>
  );
};

export default AuditLogDetailModal;
