import { useState } from 'react';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Card, CardBody } from '@/components/ui/Card';
import { Pagination } from '@/components/ui/Table';
import Button from '@/components/ui/Button/Button';
import AuditLogTable from './components/AuditLogTable';
import AuditStatsCards from './components/AuditStatsCards';
import { AlertCircle, Shield } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import { usePlatformAuditLogsQuery } from '@/hooks/queries/useAuditLogs';

const AuditLogs = () => {
  const [page, setPage] = useState(1);
  const [limit] = useState(50);

  const logsQuery = usePlatformAuditLogsQuery(page, limit);
  const logs = logsQuery.data?.data ?? [];
  const pagination = logsQuery.data?.pagination ?? {
    page,
    limit,
    total: 0,
    pages: 0,
  };
  const loading = logsQuery.isLoading;
  const logsFailed = logsQuery.isError;

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stats = {
    total: pagination.total,
    successful: logs.filter(log => log.success).length,
    failed: logs.filter(log => !log.success).length,
    uniqueTenants: new Set(logs.filter(log => log.tenantId).map(log => log.tenantId)).size
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        subtitle="Platform-wide activity tracking and security monitoring"
        color="emerald"
        icon={<Shield size={20} />}
      />

      {!logsFailed && <AuditStatsCards stats={stats} />}

      {loading && logs.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" text="Loading audit logs..." />
        </div>
      ) : logsFailed ? (
        <EmptyState
          icon={<AlertCircle size={48} />}
          title="Failed to load audit logs"
          description="Couldn't fetch platform activity. Try again."
          action={
            <Button variant="outline" size="sm" onClick={() => void logsQuery.refetch()}>
              Try again
            </Button>
          }
        />
      ) : logs.length === 0 ? (
        <EmptyState
          icon={<AlertCircle size={48} />}
          title="No audit logs found"
          description="No activity has been recorded yet"
        />
      ) : (
        <>
          <AuditLogTable
            logs={logs}
            loading={loading}
          />

          {pagination.pages > 1 && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              totalItems={pagination.total}
              itemsPerPage={pagination.limit}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}

      <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <CardBody>
          <p className="text-sm text-blue-800 dark:text-blue-300">
            <span className="font-medium">Note:</span> Audit logs track all platform activity including authentication,
            tenant management, and system operations. Logs are retained for security and compliance purposes.
            Failed login attempts and security events are highlighted for quick identification.
          </p>
        </CardBody>
      </Card>
    </div>
  );
};

export default AuditLogs;
