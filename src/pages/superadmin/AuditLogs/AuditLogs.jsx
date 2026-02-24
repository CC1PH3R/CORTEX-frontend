import { useState, useEffect } from 'react';
import { auditService } from '../../../services/superadmin';
import useToast from '../../../hooks/useToast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import EmptyState from '../../../components/ui/EmptyState';
import { Card, CardBody } from '../../../components/ui/Card';
import { Pagination } from '../../../components/ui/Table';
import Button from '../../../components/ui/Button/Button';
import AuditLogFilters from './components/AuditLogFilters';
import AuditLogTable from './components/AuditLogTable';
import AuditStatsCards from './components/AuditStatsCards';
import { RefreshCw, AlertCircle, Shield } from 'lucide-react';

const AuditLogs = () => {
  const toast = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 0
  });
  const [filters, setFilters] = useState({
    tenantId: '',
    eventType: '',
    success: '',
    search: ''
  });
  
  useEffect(() => {
    loadAuditLogs();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, pagination.limit, filters]);

  const loadAuditLogs = async () => {
    setLoading(true);
    
    const params = {
      page: pagination.page,
      limit: pagination.limit,
      ...filters
    };

    // Remove empty filters
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null) {
        delete params[key];
      }
    });

    const result = await auditService.getAuditLogs(params);
    
    if (result.success) {
      setLogs(result.data);
      setPagination(prev => ({
        ...prev,
        ...result.pagination
      }));
    } else {
      toast.error(result.error || 'Failed to load audit logs');
    }
    setLoading(false);
  };

  const handleRefresh = () => {
    loadAuditLogs();
    toast.success('Audit logs refreshed');
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Calculate quick stats from current logs
  const stats = {
    total: pagination.total,
    successful: logs.filter(log => log.success).length,
    failed: logs.filter(log => !log.success).length,
    uniqueTenants: new Set(logs.filter(log => log.tenantId).map(log => log.tenantId)).size
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Shield size={28} className="text-green-600" />
            Audit Logs
          </h1>
          <p className="text-gray-600 mt-1">Platform-wide activity tracking and security monitoring</p>
        </div>
        <Button
          variant="primary"
          icon={<RefreshCw size={16} className={loading ? 'animate-spin' : ''} />}
          onClick={handleRefresh}
          loading={loading}
        >
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <AuditStatsCards stats={stats} />

      {/* Filters */}
      <AuditLogFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        loading={loading}
      />

      {/* Audit Log Table */}
      {loading && logs.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" text="Loading audit logs..." />
        </div>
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

      <Card className="bg-blue-50 border-blue-200">
        <CardBody>
          <p className="text-sm text-blue-800">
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