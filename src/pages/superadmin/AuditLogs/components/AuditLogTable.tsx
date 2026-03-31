import { useState } from 'react';
import { CheckCircle, XCircle, Eye } from 'lucide-react';
import AuditLogDetailModal from './AuditLogDetailModal';
import { Table, TableHeader, TableHeaderCell, TableBody, TableRow, TableCell } from '../../../../components/ui/Table';
import { Badge } from '../../../../components/ui/Badge';
import Button from '../../../../components/ui/Button/Button';
import EmptyState from '../../../../components/ui/EmptyState';
import { Card } from '../../../../components/ui/Card';
import type { AuditLog } from '../../../../types/models';
import type { BadgeVariant } from '../../../../components/ui/Badge/Badge';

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

  // Format timestamp
  const formatTimestamp = (timestamp: string) => {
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
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Timestamp</TableHeaderCell>
                <TableHeaderCell>Event Type</TableHeaderCell>
                <TableHeaderCell>User / Email</TableHeaderCell>
                <TableHeaderCell>Tenant</TableHeaderCell>
                <TableHeaderCell>IP Address</TableHeaderCell>
                <TableHeaderCell align="center">Status</TableHeaderCell>
                <TableHeaderCell align="center">Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow
                  key={log.id}
                  className={`transition-colors ${!log.success ? 'bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30' : 'hover:bg-gray-50 dark:hover:bg-slate-700'}`}
                >
                  <TableCell className="whitespace-nowrap text-sm text-gray-900 dark:text-slate-100">
                    {formatTimestamp(log.createdAt)}
                  </TableCell>

                  <TableCell className="whitespace-nowrap">
                    <Badge variant={EVENT_TYPE_VARIANT_MAP[log.eventType as keyof typeof EVENT_TYPE_VARIANT_MAP] ?? 'secondary'}>
                      {formatEventType(log.eventType)}
                    </Badge>
                  </TableCell>

                  <TableCell>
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
                  </TableCell>

                  <TableCell className="whitespace-nowrap">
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
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-sm text-gray-700 dark:text-slate-300">
                    {log.ipAddress}
                  </TableCell>

                  <TableCell align="center">
                    <Badge variant={log.success ? 'success' : 'danger'}>
                      {log.success ? (
                        <><CheckCircle size={12} className="inline mr-1" />Success</>
                      ) : (
                        <><XCircle size={12} className="inline mr-1" />Failed</>
                      )}
                    </Badge>
                  </TableCell>

                  <TableCell align="center">
                    <Button
                      variant="ghost"
                      size="xs"
                      icon={<Eye size={14} />}
                      onClick={() => handleViewDetails(log)}
                      title="View details"
                    >
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {loading && logs.length > 0 && (
          <div className="absolute inset-0 bg-white dark:bg-slate-800 bg-opacity-75 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" />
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
