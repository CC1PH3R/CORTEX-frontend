import { Eye } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/tables';
import { formatCurrency, formatNumber } from '@/utils/formatters';
import { Badge, Button, Card, CardBody, CardHeader, EmptyState, StatusBadge } from '@/components/ui';

type StatusBadgeConfig = {
  variant: string;
  icon?: React.ReactNode;
  label: string;
};

const STATUS_BADGE_MAP = {
  SUSPENDED: { variant: 'warning', label: 'Suspended', icon: null },
  CANCELLED: { variant: 'danger',  label: 'Cancelled', icon: null },
} as const satisfies Record<string, StatusBadgeConfig>;

type RevenueTenant = {
  tenantId: number;
  tenantName: string;
  status: string;
  activeClients: number;
  pricePerClient: number;
  monthlyAmount: number;
  unpaidCycles?: number;
};

const TenantRevenueTable = ({ tenants, onViewDetails }: { tenants: RevenueTenant[]; onViewDetails: (tenant: RevenueTenant) => void }) => {
  const sortedTenants = [...tenants].sort((a, b) => b.monthlyAmount - a.monthlyAmount);
  const totalRevenue = tenants.reduce((sum: number, t) => sum + t.monthlyAmount, 0);

  return (
    <Card>
      <CardHeader
        title="Tenant Revenue Breakdown"
        description="Monthly revenue by tenant"
      />
      <CardBody className="p-0">
        {tenants.length === 0 ? (
          <EmptyState title="No tenants found" />
        ) : (
          <div>
            <DataTable
              columns={[
                {
                  key: 'tenantName',
                  label: 'Tenant',
                  sortable: true,
                  render: (tenant) => (
                    <>
                      <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{tenant.tenantName}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">ID: {tenant.tenantId}</p>
                    </>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  sortable: true,
                  align: 'center',
                  render: (tenant) => <StatusBadge status={tenant.status} customMapping={STATUS_BADGE_MAP} />,
                },
                { key: 'activeClients', label: 'Active Clients', sortable: true, align: 'right', render: (tenant) => formatNumber(tenant.activeClients) },
                { key: 'pricePerClient', label: 'Price/Client', sortable: true, align: 'right', render: (tenant) => formatCurrency(tenant.pricePerClient, 'KSH', 0) },
                {
                  key: 'monthlyAmount',
                  label: 'Monthly Revenue',
                  sortable: true,
                  align: 'right',
                  render: (tenant) => (
                    <>
                      <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{formatCurrency(tenant.monthlyAmount, 'KSH', 0)}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">{tenant.activeClients} × {tenant.pricePerClient}</p>
                    </>
                  ),
                },
                {
                  key: 'unpaidCycles',
                  label: 'Unpaid',
                  sortable: true,
                  align: 'center',
                  render: (tenant) => (
                    <>
                      {(tenant.unpaidCycles ?? 0) > 0 ? (
                        <Badge variant="warning">{tenant.unpaidCycles} unpaid</Badge>
                      ) : (
                        <span className="text-xs text-gray-400 dark:text-slate-500">—</span>
                      )}
                    </>
                  ),
                },
                {
                  key: 'actions',
                  label: 'Actions',
                  align: 'center',
                  render: (tenant) => (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Eye size={16} />}
                      onClick={() => onViewDetails(tenant)}
                    >
                      Details
                    </Button>
                  ),
                },
              ] satisfies DataTableColumn<RevenueTenant>[]}
              data={sortedTenants}
              searchable={false}
              pageSize={Math.max(sortedTenants.length, 1)}
              initialSort={{ key: 'monthlyAmount', direction: 'desc' }}
              wrapperClassName="border-0 rounded-none shadow-none"
              getRowKey={(tenant) => tenant.tenantId}
            />
            <div className="bg-gray-50 dark:bg-slate-900/50 border-t-2 border-gray-300 dark:border-slate-600 px-4 py-3 grid grid-cols-7 gap-2">
              <div className="col-span-4 font-semibold">Total Monthly Revenue</div>
              <div className="col-span-1 text-right text-lg font-bold text-green-600">
                {formatCurrency(totalRevenue, 'KSH', 0)}
              </div>
              <div className="col-span-2" />
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export default TenantRevenueTable;
