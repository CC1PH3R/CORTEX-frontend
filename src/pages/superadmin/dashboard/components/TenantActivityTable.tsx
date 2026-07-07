import { useNavigate } from 'react-router-dom';
import { ExternalLink, TrendingUp, TrendingDown } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/tables';
import { EmptyState, StatusBadge } from '@/components/ui';
import { formatNumber, formatCurrency } from '@/utils/formatters';
import { Button } from '@/components/ui';

// Extend StatusBadge with tenant-specific statuses not in the default map
const TENANT_STATUS_MAP = {
  SUSPENDED: { variant: 'warning', label: 'Suspended' },
};

const getRevenueTrend = (current: number, previous: number) => {
  if (!previous || previous === 0) return null;
  return (((current - previous) / previous) * 100).toFixed(1);
};

const TenantActivityTable = ({ tenants }: { tenants?: { tenantId: number; tenantName: string; status: string; activeClients: number; pricePerClient: number; monthlyAmount: number; previousMonthAmount?: number }[] }) => {
  const navigate = useNavigate();

  if (!tenants || tenants.length === 0) {
    return <EmptyState title="No tenant data available" variant="empty" />;
  }

  const columns: DataTableColumn<{ tenantId: number; tenantName: string; status: string; activeClients: number; pricePerClient: number; monthlyAmount: number; previousMonthAmount?: number }>[] = [
    {
      key: 'tenantName',
      label: 'Tenant',
      sortable: true,
      render: (tenant) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium text-gray-800 dark:text-slate-200">{tenant.tenantName}</span>
          <span className="text-xs text-gray-500 dark:text-slate-400">ID: {tenant.tenantId}</span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      align: 'center',
      render: (tenant) => <StatusBadge status={tenant.status} customMapping={TENANT_STATUS_MAP} />,
    },
    {
      key: 'activeClients',
      label: 'Active Clients',
      sortable: true,
      align: 'right',
      render: (tenant) => <span className="font-medium">{formatNumber(tenant.activeClients)}</span>,
    },
    {
      key: 'pricePerClient',
      label: 'Price/Client',
      sortable: true,
      align: 'right',
      render: (tenant) => formatCurrency(tenant.pricePerClient, 'KSH', 0),
    },
    {
      key: 'monthlyAmount',
      label: 'Monthly Revenue',
      sortable: true,
      align: 'right',
      render: (tenant) => {
        const trend = getRevenueTrend(tenant.monthlyAmount, tenant.previousMonthAmount ?? 0);
        return (
          <div className="flex items-center justify-end gap-2">
            <span className="font-medium">{formatCurrency(tenant.monthlyAmount, 'KSH', 0)}</span>
            {trend && (
              <div className={`flex items-center gap-1 text-xs ${parseFloat(trend) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {parseFloat(trend) > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                <span>{Math.abs(Number(trend))}%</span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      render: (tenant) => (
        <Button
          variant="ghost"
          size="xs"
          icon={<ExternalLink size={14} />}
          iconPosition="right"
          onClick={() => navigate(`/superadmin/tenants/${tenant.tenantId}`)}
          className="text-green-600 hover:text-green-700"
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <div>
      <DataTable
        columns={columns}
        data={tenants.slice(0, 10)}
        searchable={false}
        pageSize={10}
        initialSort={{ key: 'monthlyAmount', direction: 'desc' }}
        wrapperClassName="border-0 shadow-none rounded-none"
        getRowKey={(tenant) => tenant.tenantId}
      />

      {tenants.length > 10 && (
        <div className="text-center py-4 border-t border-gray-200 dark:border-slate-700">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/superadmin/tenants')}
            className="text-green-600 hover:text-green-700"
          >
            View all {tenants.length} tenants →
          </Button>
        </div>
      )}
    </div>
  );
};

export default TenantActivityTable;
