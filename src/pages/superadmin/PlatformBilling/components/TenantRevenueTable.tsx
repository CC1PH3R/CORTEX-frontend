import { Eye } from 'lucide-react';
import { DataTable } from '@/components/tables';
import { formatCurrency, formatNumber } from '@/utils/formatters';
import { Badge, Button, Card, CardBody, CardHeader, EmptyState, StatusBadge } from '@/components/ui';

type StatusBadgeConfig = {
  variant: string;
  icon?: React.ReactNode;
  label: string;
};

const STATUS_BADGE_MAP = {
  SUSPENDED: { variant: 'warning', label: 'Suspended', icon: null },
  CANCELLED: { variant: 'danger', label: 'Cancelled', icon: null },
} as const satisfies Record<string, StatusBadgeConfig>;

export type RevenueTenant = {
  tenantId: number;
  tenantName: string;
  status: string;
  activeClients: number;
  pricePerClient: number;
  pppoeAmount?: number;
  hotspotCollections?: number;
  hotspotCommissionPercent?: number;
  hotspotFee?: number;
  monthlyAmount: number;
  unpaidCycles?: number;
};

const TenantRevenueTable = ({
  tenants,
  onViewDetails,
}: {
  tenants: RevenueTenant[];
  onViewDetails: (tenant: RevenueTenant) => void;
}) => {
  const sortedTenants = [...tenants].sort((a, b) => b.monthlyAmount - a.monthlyAmount);
  const totalRevenue = tenants.reduce((sum, t) => sum + t.monthlyAmount, 0);

  return (
    <Card>
      <CardHeader
        title="Tenant Revenue Breakdown"
        description="PPPoE headcount + hotspot commission"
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
                      <p className="text-sm font-medium text-gray-900 dark:text-slate-100">
                        {tenant.tenantName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        ID: {tenant.tenantId}
                      </p>
                    </>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  sortable: true,
                  align: 'center',
                  render: (tenant) => (
                    <StatusBadge status={tenant.status} customMapping={STATUS_BADGE_MAP} />
                  ),
                },
                {
                  key: 'activeClients',
                  label: 'PPPoE clients',
                  sortable: true,
                  align: 'right',
                  render: (tenant) => formatNumber(tenant.activeClients),
                },
                {
                  key: 'pppoeAmount',
                  label: 'PPPoE fee',
                  sortable: true,
                  align: 'right',
                  render: (tenant) =>
                    formatCurrency(
                      tenant.pppoeAmount ?? tenant.activeClients * tenant.pricePerClient,
                      'KSH',
                      0
                    ),
                },
                {
                  key: 'hotspotFee',
                  label: 'Hotspot fee',
                  sortable: true,
                  align: 'right',
                  render: (tenant) => (
                    <>
                      <p className="text-sm font-medium text-gray-900 dark:text-slate-100">
                        {formatCurrency(tenant.hotspotFee ?? 0, 'KSH', 0)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        {formatCurrency(tenant.hotspotCollections ?? 0, 'KSH', 0)} ×{' '}
                        {tenant.hotspotCommissionPercent ?? 0}%
                      </p>
                    </>
                  ),
                },
                {
                  key: 'monthlyAmount',
                  label: 'Total due',
                  sortable: true,
                  align: 'right',
                  render: (tenant) => (
                    <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                      {formatCurrency(tenant.monthlyAmount, 'KSH', 0)}
                    </p>
                  ),
                },
                {
                  key: 'unpaidCycles',
                  label: 'Unpaid',
                  sortable: true,
                  align: 'center',
                  render: (tenant) =>
                    (tenant.unpaidCycles ?? 0) > 0 ? (
                      <Badge variant="warning">{tenant.unpaidCycles}</Badge>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    ),
                },
                {
                  key: 'actions',
                  label: '',
                  align: 'right',
                  render: (tenant) => (
                    <Button variant="ghost" size="sm" onClick={() => onViewDetails(tenant)}>
                      <Eye size={14} />
                      Details
                    </Button>
                  ),
                },
              ]}
              data={sortedTenants}
              searchable={false}
              pageSize={Math.max(sortedTenants.length, 1)}
              initialSort={{ key: 'monthlyAmount', direction: 'desc' }}
              wrapperClassName="border-0 rounded-none shadow-none"
              getRowKey={(tenant) => tenant.tenantId}
            />
            <div className="bg-gray-50 dark:bg-slate-900/50 border-t-2 border-gray-300 dark:border-slate-600 px-4 py-3 flex justify-between items-center gap-4">
              <span className="font-semibold text-gray-800 dark:text-slate-200">
                Total platform due
              </span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatCurrency(totalRevenue, 'KSH', 0)}
              </span>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export default TenantRevenueTable;
