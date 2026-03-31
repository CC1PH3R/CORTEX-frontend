import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Search, Filter, Plus, RefreshCw } from 'lucide-react';

import { tenantService } from '../../../services/superadmin';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import TenantDetailsModal from './components/TenantDetailsModal';
import useToast from '../../../hooks/useToast';
import { Card, CardBody } from '../../../components/ui/Card';
import { StatusBadge } from '../../../components/ui/Badge';
import {
  Table, TableHeader, TableHeaderCell, TableBody, TableRow, TableCell, Pagination
} from '../../../components/ui/Table';
import Button from '../../../components/ui/Button/Button';
import EmptyState from '../../../components/ui/EmptyState';
import { Input, Select } from '../../../components/ui/Form';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import type { Tenant, TenantStatus } from '../../../types/models';

const TENANT_STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Status' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'SUSPENDED', label: 'Suspended' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const TENANT_STATUS_MAP = {
  SUSPENDED: { variant: 'warning', label: 'Suspended' },
};

const TenantList = () => {
  const navigate = useNavigate();
  const toast = useToast();

  // State
  const [tenants, setTenants] = useState<Tenant[]>([]);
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
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});

  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState<{ open: boolean; title: string; message: string; onConfirm: (() => void) | null; variant: 'danger' | 'warning' | 'info'; confirmLabel: string; loading: boolean }>({
    open: false, title: '', message: '', variant: 'danger',
    confirmLabel: 'Confirm', onConfirm: null, loading: false,
  });
  const closeConfirmDialog = () =>
    setConfirmDialog((prev) => ({ ...prev, open: false, loading: false }));

  // Modal state
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);

  useEffect(() => {
    loadTenants();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, statusFilter]);

  // Load tenants with current filters
  const loadTenants = async () => {
    setLoading(true);

    try {
      const params: Record<string, string | number> = {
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
    } catch (error: unknown) {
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination({ ...pagination, page: 1 });
    loadTenants();
  };

  const handleTenantClick = (tenant: Tenant) => {
    setSelectedTenant(tenant);
  };

  const handleCloseModal = () => {
    setSelectedTenant(null);
  };

  const handleModalUpdate = async () => {
    loadTenants();
  };

  const handleStatusChange = (tenantId: number, tenantName: string, newStatus: TenantStatus) => {
    const isSuspend = newStatus === 'SUSPENDED';
    setConfirmDialog({
      open: true,
      title: isSuspend ? 'Suspend Tenant' : 'Activate Tenant',
      message: isSuspend
        ? `Suspend "${tenantName}"? They will lose access to the platform.`
        : `Activate "${tenantName}"?`,
      variant: isSuspend ? 'warning' : 'info',
      confirmLabel: isSuspend ? 'Suspend' : 'Activate',
      onConfirm: () => doStatusChange(tenantId, newStatus),
      loading: false,
    });
  };

  const doStatusChange = async (tenantId: number, newStatus: TenantStatus) => {
    setConfirmDialog((prev) => ({ ...prev, loading: true }));
    setActionLoading(prev => ({ ...prev, [`status-${tenantId}`]: true }));
    try {
      const result = await tenantService.updateTenantStatus(tenantId, newStatus);
      if (result.success) {
        toast.success(result.message);
        loadTenants();
      } else {
        toast.error(result.error);
      }
    } catch (error: unknown) {
      console.error('Status change error:', error);
      toast.error('Failed to update tenant status');
    } finally {
      setActionLoading(prev => ({ ...prev, [`status-${tenantId}`]: false }));
      closeConfirmDialog();
    }
  };

  const handleDelete = (tenantId: number, tenantName: string) => {
    setConfirmDialog({
      open: true,
      title: 'Delete Tenant',
      message: `Delete "${tenantName}"? This will mark them as CANCELLED and cannot be undone.`,
      variant: 'danger',
      confirmLabel: 'Delete',
      onConfirm: () => doDelete(tenantId),
      loading: false,
    });
  };

  const doDelete = async (tenantId: number) => {
    setConfirmDialog((prev) => ({ ...prev, loading: true }));
    setActionLoading(prev => ({ ...prev, [`delete-${tenantId}`]: true }));
    try {
      const result = await tenantService.deleteTenant(tenantId);
      if (result.success) {
        toast.success(result.message);
        loadTenants();
      } else {
        toast.error(result.error);
      }
    } catch (error: unknown) {
      console.error('Delete tenant error:', error);
      toast.error('Failed to delete tenant');
    } finally {
      setActionLoading(prev => ({ ...prev, [`delete-${tenantId}`]: false }));
      closeConfirmDialog();
    }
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
          <h1 className="text-2xl font-bold text-gray-800 dark:text-slate-200">Tenants</h1>
          <p className="text-gray-600 dark:text-slate-400 mt-1">Manage ISP tenants and their configurations</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" loading={refreshing} onClick={handleRefresh}>
            <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </Button>
          <Button variant="primary" onClick={() => navigate('/superadmin/tenants/new')}>
            <Plus size={18} />
            Add Tenant
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardBody>
          <div className="flex flex-col md:flex-row gap-4">
            <form onSubmit={handleSearch} className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={18} />
                <Input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name or subdomain..."
                  className="pl-10"
                />
              </div>
            </form>
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-gray-400 dark:text-slate-500" />
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPagination({ ...pagination, page: 1 });
                }}
                options={TENANT_STATUS_OPTIONS}
              />
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Tenants Table */}
      <Card>
        {tenants.length === 0 ? (
          <EmptyState
            icon={<Building2 className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
            title="No tenants found"
            description={
              searchTerm || statusFilter !== 'ALL'
                ? 'Try adjusting your filters'
                : 'Get started by adding your first tenant'
            }
          />
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Tenant</TableHeaderCell>
                  <TableHeaderCell align="center">Status</TableHeaderCell>
                  <TableHeaderCell align="center">Users</TableHeaderCell>
                  <TableHeaderCell align="center">Clients</TableHeaderCell>
                  <TableHeaderCell align="center">Packages</TableHeaderCell>
                  <TableHeaderCell align="right">Price/Client</TableHeaderCell>
                  <TableHeaderCell align="center">Created</TableHeaderCell>
                  <TableHeaderCell align="center">Actions</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tenants.map((tenant) => (
                  <TableRow key={tenant.id} onClick={() => handleTenantClick(tenant)}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-50 rounded-lg">
                          <Building2 size={20} className="text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800 dark:text-slate-200">{tenant.displayName}</p>
                          <p className="text-xs text-gray-500 dark:text-slate-400">{tenant.subdomain}.cortexautobill.com</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell align="center">
                      <StatusBadge status={tenant.status} customMapping={TENANT_STATUS_MAP} />
                    </TableCell>
                    <TableCell align="center">{tenant._count?.users || 0}</TableCell>
                    <TableCell align="center">{tenant._count?.clients || 0}</TableCell>
                    <TableCell align="center">{tenant._count?.packages || 0}</TableCell>
                    <TableCell align="right">
                      <span className="font-medium">KES {tenant.pricePerClient.toLocaleString()}</span>
                    </TableCell>
                    <TableCell align="center">
                      <span className="text-xs text-gray-500 dark:text-slate-400">
                        {new Date(tenant.createdAt).toLocaleDateString()}
                      </span>
                    </TableCell>
                    <TableCell align="center">
                      <div className="flex items-center justify-center gap-2">
                        {tenant.status === 'ACTIVE' ? (
                          <Button
                            variant="warning"
                            size="xs"
                            loading={actionLoading[`status-${tenant.id}`]}
                            onClick={() => handleStatusChange(tenant.id, tenant.displayName, 'SUSPENDED')}
                          >
                            Suspend
                          </Button>
                        ) : (
                          <Button
                            variant="success"
                            size="xs"
                            loading={actionLoading[`status-${tenant.id}`]}
                            onClick={() => handleStatusChange(tenant.id, tenant.displayName, 'ACTIVE')}
                          >
                            Activate
                          </Button>
                        )}
                        <Button
                          variant="danger"
                          size="xs"
                          loading={actionLoading[`delete-${tenant.id}`]}
                          onClick={() => handleDelete(tenant.id, tenant.displayName)}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {pagination.pages > 1 && (
              <div className="border-t border-gray-200 dark:border-slate-700 px-4 py-3">
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.pages}
                  totalItems={pagination.total}
                  itemsPerPage={pagination.limit}
                  onPageChange={(page) => setPagination({ ...pagination, page })}
                />
              </div>
            )}
          </>
        )}
      </Card>

      {selectedTenant && (
        <TenantDetailsModal
          tenant={selectedTenant}
          onClose={handleCloseModal}
          onUpdate={handleModalUpdate}
        />
      )}

      <ConfirmDialog
        isOpen={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        variant={confirmDialog.variant}
        confirmLabel={confirmDialog.confirmLabel}
        loading={confirmDialog.loading}
        onConfirm={() => confirmDialog.onConfirm?.()}
        onCancel={closeConfirmDialog}
      />
    </div>
  );
};

export default TenantList;
