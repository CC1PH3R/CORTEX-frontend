import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Search, Filter, Plus, RefreshCw, Edit2, Settings } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/tables';

import { tenantService } from '../../../services/superadmin';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import TenantDetailsModal from './components/TenantDetailsModal';
import useToast from '../../../hooks/useToast';
import { Button, Card, CardBody, EmptyState, PageHeader, StatusBadge } from '@/components/ui';
import { Pagination } from '../../../components/ui/Table';
import { Input, Select } from '../../../components/ui/Form';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { formatCurrency, formatNumber, formatDate } from '@/utils/formatters';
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
  const [openInEditMode, setOpenInEditMode] = useState(false);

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
    setOpenInEditMode(false);
    setSelectedTenant(tenant);
  };

  const handleEditTenant = (tenant: Tenant) => {
    setOpenInEditMode(true);
    setSelectedTenant(tenant);
  };

  const handleCloseModal = () => {
    setSelectedTenant(null);
    setOpenInEditMode(false);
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
      <PageHeader
        title="Tenants"
        subtitle="Manage ISP tenants and their configurations"
        color="blue"
        icon={<Building2 size={20} />}
        actions={
          <div className="flex items-center gap-3">
            <Button variant="outline" loading={refreshing} onClick={handleRefresh} icon={<RefreshCw size={18} />}>
              Refresh
            </Button>
            <Button variant="primary" onClick={() => navigate('/superadmin/tenants/new')}>
              <Plus size={18} />
              Add Tenant
            </Button>
          </div>
        }
      />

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
            <DataTable
              columns={[
                {
                  key: 'displayName',
                  label: 'Tenant',
                  sortable: true,
                  render: (tenant) => (
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-50 rounded-lg">
                        <Building2 size={20} className="text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800 dark:text-slate-200">{tenant.displayName}</p>
                        <p className="text-xs text-gray-500 dark:text-slate-400">{tenant.subdomain}.cortexautobill.com</p>
                      </div>
                    </div>
                  ),
                },
                { key: 'status', label: 'Status', sortable: true, align: 'center', render: (tenant) => <StatusBadge status={tenant.status} customMapping={TENANT_STATUS_MAP} /> },
                { key: '_count.users', label: 'Users', sortable: true, align: 'center', render: (tenant) => formatNumber(tenant._count?.users || 0) },
                { key: '_count.clients', label: 'Clients', sortable: true, align: 'center', render: (tenant) => formatNumber(tenant._count?.clients || 0) },
                { key: '_count.packages', label: 'Packages', sortable: true, align: 'center', render: (tenant) => formatNumber(tenant._count?.packages || 0) },
                { key: 'pricePerClient', label: 'Price/Client', sortable: true, align: 'right', render: (tenant) => <span className="font-medium">{formatCurrency(tenant.pricePerClient, 'KSH', 0)}</span> },
                { key: 'createdAt', label: 'Created', sortable: true, align: 'center', render: (tenant) => <span className="text-xs text-gray-500 dark:text-slate-400">{formatDate(tenant.createdAt, 'short')}</span> },
                {
                  key: 'actions',
                  label: 'Actions',
                  align: 'center',
                  render: (tenant) => (
                    <div className="flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="primary"
                        size="xs"
                        onClick={() => handleEditTenant(tenant)}
                      >
                        <Edit2 size={14} />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => navigate(`/superadmin/tenants/${tenant.id}/settings`)}
                      >
                        <Settings size={14} />
                        Settings
                      </Button>
                    </div>
                  ),
                },
              ] satisfies DataTableColumn<Tenant>[]}
              data={tenants}
              searchable={false}
              pageSize={Math.max(tenants.length, 1)}
              initialSort={{ key: 'createdAt', direction: 'desc' }}
              wrapperClassName="border-0 rounded-none shadow-none"
              getRowKey={(tenant) => tenant.id}
              onRowClick={handleTenantClick}
            />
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
          onSuspend={(id, name, status) => handleStatusChange(id, name, status)}
          onDelete={(id, name) => handleDelete(id, name)}
          initialEditing={openInEditMode}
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
