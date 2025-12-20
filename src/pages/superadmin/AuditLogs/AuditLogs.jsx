import { useState, useEffect } from 'react';
import { auditService } from '../../../services/superadmin';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import AuditLogFilters from './components/AuditLogFilters';
import AuditLogTable from './components/AuditLogTable';
import AuditStatsCards from './components/AuditStatsCards';
import { RefreshCw, AlertCircle, Shield } from 'lucide-react';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 0
  });
  
  // Filters
  const [filters, setFilters] = useState({
    tenantId: '',
    eventType: '',
    success: '',
    search: ''
  });

  useEffect(() => {
    loadAuditLogs();
  }, [pagination.page, filters]);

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
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to page 1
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
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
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
        <div className="flex flex-col items-center justify-center py-12 text-gray-500">
          <AlertCircle size={48} className="mb-4" />
          <p className="text-lg font-medium">No audit logs found</p>
          <p className="text-sm mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          <AuditLogTable
            logs={logs}
            loading={loading}
          />

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing page {pagination.page} of {pagination.pages} ({pagination.total.toLocaleString()} total logs)
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  {/* Page numbers */}
                  <div className="flex items-center gap-1">
                    {[...Array(Math.min(5, pagination.pages))].map((_, idx) => {
                      let pageNum;
                      if (pagination.pages <= 5) {
                        pageNum = idx + 1;
                      } else if (pagination.page <= 3) {
                        pageNum = idx + 1;
                      } else if (pagination.page >= pagination.pages - 2) {
                        pageNum = pagination.pages - 4 + idx;
                      } else {
                        pageNum = pagination.page - 2 + idx;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`px-3 py-1.5 text-sm font-medium rounded-md ${
                            pagination.page === pageNum
                              ? 'bg-green-600 text-white'
                              : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.pages}
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <span className="font-medium">Note:</span> Audit logs track all platform activity including authentication, 
          tenant management, and system operations. Logs are retained for security and compliance purposes. 
          Failed login attempts and security events are highlighted for quick identification.
        </p>
      </div>
    </div>
  );
};

export default AuditLogs;