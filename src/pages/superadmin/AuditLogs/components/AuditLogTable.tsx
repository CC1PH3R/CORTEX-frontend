import { useState } from 'react';
import { CheckCircle, XCircle, Eye } from 'lucide-react';
import AuditLogDetailModal from './AuditLogDetailModal';
import { DataTable, type DataTableColumn } from '@/components/tables';
import { Badge, Button, Card, EmptyState, LoadingSpinner } from '@/components/ui';
import type { AuditLog } from '@/types/models';
import type { BadgeVariant } from '@/components/ui';
import { formatDate } from '@/utils';

const EVENT_TYPE_VARIANT_MAP = {
  LOGIN_SUCCESS:       'success',
  LOGIN_FAILED:        'danger',
  LOGOUT:              'secondary',
  TENANT_CREATED:      'info',
  TENANT_UPDATED:      'info',
  TENANT_DELETED:      'danger',
  USER_CREATED:        'primary',
  USER_UPDATED:        'primary',
  USER_DELETED:        'danger',
  CREDENTIALS_UPDATED: 'warning',
  SYSTEM_ACCESS:       'secondary',
} as const satisfies Record<string, BadgeVariant>;

type AuditLogWithRelations = AuditLog & {
  user?: { username: string; email: string; id: number } | null;
  tenant?: { displayName: string; id: number } | null;
};

const AuditLogTable = ({ logs, loading }: { logs: AuditLogWithRelations[]; loading?: boolean }) => {
  const [selectedLog, setSelectedLog] = useState<AuditLogWithRelations | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Format event type for display
  const formatEventType = (eventType: string) => {
    return eventType
      .split('_')
      .map((word: string) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  const handleViewDetails = (log: AuditLogWithRelations) => {
    setSelectedLog(log);
    setShowDetailModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailModal(false);
    setSelectedLog(null);
  };

  if (!loading && logs.length === 0) {
    return <EmptyState title="No audit logs found" description="Try adjusting your filters" />;
  }

  return (
    <>
      <Card className="overflow-hidden">
        <DataTable
          columns={[
            { key: 'createdAt', label: 'Timestamp', sortable: true, className: 'whitespace-nowrap', render: (log) => formatDate(log.createdAt, 'timestamp') },
            {
              key: 'eventType',
              label: 'Event Type',
              sortable: true,
              className: 'whitespace-nowrap',
              render: (log) => (
                <Badge variant={EVENT_TYPE_VARIANT_MAP[log.eventType as keyof typeof EVENT_TYPE_VARIANT_MAP] ?? 'secondary'}>
                  {formatEventType(log.eventType)}
                </Badge>
              ),
            },
            {
              key: 'user.email',
              label: 'User / Email',
              render: (log) => (
                <>
                  {log.user ? (
                    <>
                      <div className="text-sm font-medium text-gray-900 dark:text-slate-100">{log.user.username}</div>
                      <div className="text-xs text-gray-500 dark:text-slate-400">{log.user.email}</div>
                    </>
                  ) : log.email ? (
                    <div className="text-sm text-gray-700 dark:text-slate-300">{log.email}</div>
                  ) : (
                    <span className="text-sm text-gray-400 dark:text-slate-500">N/A</span>
                  )}
                </>
              ),
            },
            {
              key: 'tenant.displayName',
              label: 'Tenant',
              render: (log) => (
                <>
                  {log.tenant ? (
                    <>
                      <div className="text-sm text-gray-900 dark:text-slate-100">{log.tenant.displayName}</div>
                      <div className="text-xs text-gray-500 dark:text-slate-400">ID: {log.tenantId}</div>
                    </>
                  ) : log.tenantId ? (
                    <div className="text-sm text-gray-700 dark:text-slate-300">Tenant {log.tenantId}</div>
                  ) : (
                    <span className="text-sm text-gray-400 dark:text-slate-500">Platform</span>
                  )}
                </>
              ),
            },
            { key: 'ipAddress', label: 'IP Address', sortable: true, className: 'whitespace-nowrap text-sm text-gray-700 dark:text-slate-300' },
            {
              key: 'success',
              label: 'Status',
              sortable: true,
              align: 'center',
              className: 'whitespace-nowrap',
              render: (log) => (
                <Badge variant={log.success ? 'success' : 'danger'}>
                  {log.success ? (
                    <><CheckCircle size={12} className="inline mr-1" />Success</>
                  ) : (
                    <><XCircle size={12} className="inline mr-1" />Failed</>
                  )}
                </Badge>
              ),
            },
            {
              key: 'actions',
              label: 'Actions',
              align: 'center',
              className: 'whitespace-nowrap',
              render: (log) => (
                <Button
                  variant="ghost"
                  size="xs"
                  icon={<Eye size={14} />}
                  onClick={() => handleViewDetails(log)}
                  title="View details"
                >
                  Details
                </Button>
              ),
            },
          ] satisfies DataTableColumn<AuditLogWithRelations>[]}
          data={logs}
          loading={Boolean(loading)}
          searchable={false}
          pageSize={Math.max(logs.length, 1)}
          initialSort={{ key: 'createdAt', direction: 'desc' }}
          wrapperClassName="border-0 rounded-none"
          rowClassName={(log) => (!log.success ? 'bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30' : '')}
          getRowKey={(log) => log.id}
        />

        {loading && logs.length > 0 && (
          <div className="absolute inset-0 bg-white dark:bg-slate-800 bg-opacity-75 flex items-center justify-center">
            <LoadingSpinner inline size="md" />
          </div>
        )}
      </Card>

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
