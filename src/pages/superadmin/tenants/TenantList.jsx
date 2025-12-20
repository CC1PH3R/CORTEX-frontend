import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Building2, Search, Filter, Plus, MoreVertical, RefreshCw, AlertCircle, CheckCircle, XCircle, Trash2 } from 'lucide-react';

import { tenantService } from '../../../services/superadmin';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import TenantDetailsModal from './components/TenantDetailsModal';

const TenantList = () => {
  const navigate = useNavigate();

  // State
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });
  const [activeDropdown, setActiveDropdown] = useState(null);
  
  // Modal state
  const [selectedTenant, setSelectedTenant] = useState(null);

  useEffect(() => {
    loadTenants();
  }, [pagination.page, statusFilter]);

  // Load tenants with current filters
  const loadTenants = async () => {
    setLoading(true);

    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit
      };

      if (statusFilter !== 'ALL') {
        params.status = statusFilter;
      }

      if (searchTerm) {
        params.search = searchTerm;
      }

      const result = await tenantService.getAllTenants(params);

      if (result.success) {
        setTenants(result.data.data);
        setPagination(result.data.pagination);
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error('Load tenants error:', error);
      toast.error('Failed to load tenants');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTenants();
    setRefreshing(false);
    toast.success('Tenant list refreshed');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination({ ...pagination, page: 1 });
    loadTenants();
  };

  const handleTenantClick = (tenant) => {
    setSelectedTenant(tenant);
    setActiveDropdown(null); // Close any open dropdown
  };

  const handleCloseModal = () => {
    setSelectedTenant(null);
  };

  const handleModalUpdate = () => {
    loadTenants();
  };

  const handleStatusChange = async (tenantId, newStatus) => {
    if (!window.confirm(`Are you sure you want to change this tenant's status to ${newStatus}?`)) {
      return;
    }

    try {
      const result = await tenantService.updateTenantStatus(tenantId, newStatus);

      if (result.success) {
        toast.success(result.message);
        loadTenants();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error('Status change error:', error);
      toast.error('Failed to update tenant status');
    }

    setActiveDropdown(null);
    };

  const handleDelete = async (tenantId, tenantName) => {
    if (!window.confirm(
      `Are you sure you want to delete tenant "${tenantName}"? This will mark them as CANCELLED.`
    )) {
      return;
    }

    try {
      const result = await tenantService.deleteTenant(tenantId);

      if (result.success) {
        toast.success(result.message);
        loadTenants();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error('Delete tenant error:', error);
      toast.error('Failed to delete tenant');
    }

    setActiveDropdown(null);
  };

  
  // Status badge component
  const StatusBadge = ({ status }) => {
    const styles = {
      ACTIVE: 'bg-green-100 text-green-700 border-green-200',
      SUSPENDED: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      CANCELLED: 'bg-red-100 text-red-700 border-red-200'
    };

    const icons = {
      ACTIVE: CheckCircle,
      SUSPENDED: AlertCircle,
      CANCELLED: XCircle
    };

    const Icon = icons[status] || AlertCircle;

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border ${styles[status]}`}>
        <Icon size={12} />
        {status}
      </span>
    );
  };

  // Actions dropdown component
  const ActionsDropdown = ({ tenant }) => {
    const isOpen = activeDropdown === tenant.id;

    return (
      <div className="relative">
        <button
          onClick={() => setActiveDropdown(isOpen ? null : tenant.id)}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors"
        >
          <MoreVertical size={16} />
        </button>

        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setActiveDropdown(null)}
            />

            {/* Dropdown menu */}
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
              <div className="border-t border-gray-100 my-1" />

              {tenant.status !== 'ACTIVE' && (
                <button
                  onClick={() => handleStatusChange(tenant.id, 'ACTIVE')}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-green-600 hover:bg-green-50"
                >
                  <CheckCircle size={14} />
                  Activate
                </button>
              )}

              {tenant.status === 'ACTIVE' && (
                <button
                  onClick={() => handleStatusChange(tenant.id, 'SUSPENDED')}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-yellow-600 hover:bg-yellow-50"
                >
                  <AlertCircle size={14} />
                  Suspend
                </button>
              )}

              <div className="border-t border-gray-100 my-1" />

              <button
                onClick={() => handleDelete(tenant.id, tenant.displayName)}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </>
        )}
      </div>
    );
  };

  // Loading state
  if (loading && tenants.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" text="Loading tenants..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Tenants</h1>
          <p className="text-gray-600 mt-1">
            Manage ISP tenants and their configurations
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            onClick={() => navigate('/superadmin/tenants/new')}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Plus size={18} />
            Add Tenant
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name or subdomain..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
          </form>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPagination({ ...pagination, page: 1 });
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tenants Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                  Tenant
                </th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                  Status
                </th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                  Users
                </th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                  Clients
                </th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                  Packages
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                  Price/Client
                </th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                  Created
                </th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tenants.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-gray-500">
                    <Building2 className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                    <p className="text-lg font-medium">No tenants found</p>
                    <p className="text-sm mt-1">
                      {searchTerm || statusFilter !== 'ALL'
                        ? 'Try adjusting your filters'
                        : 'Get started by adding your first tenant'}
                    </p>
                  </td>
                </tr>
              ) : (
                tenants.map((tenant) => (
                  <tr
                    key={tenant.id}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => handleTenantClick(tenant)}
                  >
                    {/* Tenant Info */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-50 rounded-lg">
                          <Building2 size={20} className="text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {tenant.displayName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {tenant.subdomain}.cortexautobill.com
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={tenant.status} />
                    </td>

                    {/* Users */}
                    <td className="py-3 px-4 text-center">
                      <span className="text-sm text-gray-800">
                        {tenant._count?.users || 0}
                      </span>
                    </td>

                    {/* Clients */}
                    <td className="py-3 px-4 text-center">
                      <span className="text-sm text-gray-800">
                        {tenant._count?.clients || 0}
                      </span>
                    </td>

                    {/* Packages */}
                    <td className="py-3 px-4 text-center">
                      <span className="text-sm text-gray-800">
                        {tenant._count?.packages || 0}
                      </span>
                    </td>

                    {/* Price per Client */}
                    <td className="py-3 px-4 text-right">
                      <span className="text-sm font-medium text-gray-800">
                        KES {tenant.pricePerClient.toLocaleString()}
                      </span>
                    </td>

                    {/* Created Date */}
                    <td className="py-3 px-4 text-center">
                      <span className="text-xs text-gray-500">
                        {new Date(tenant.createdAt).toLocaleDateString()}
                      </span>
                    </td>

                    {/* Actions */}
                    <td
                      className="py-3 px-4 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ActionsDropdown tenant={tenant} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="border-t border-gray-200 px-4 py-3 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
              {pagination.total} tenants
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                disabled={pagination.page === 1}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <span className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.pages}
              </span>

              <button
                onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                disabled={pagination.page === pagination.pages}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tenant Details Modal */}
      {selectedTenant && (
        <TenantDetailsModal
          tenant={selectedTenant}
          onClose={handleCloseModal}
          onUpdate={handleModalUpdate}
        />
      )}
    </div>
  );
};

export default TenantList;