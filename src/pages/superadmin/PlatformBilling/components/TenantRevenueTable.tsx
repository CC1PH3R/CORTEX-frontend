import { Eye } from 'lucide-react';
import { formatCurrency, formatNumber } from '@/utils/formatters';
import { Card, CardHeader, CardBody } from '../../../../components/ui/Card';
import { Table, TableHeader, TableHeaderCell, TableBody, TableRow, TableCell } from '../../../../components/ui/Table';
import { StatusBadge, Badge } from '../../../../components/ui/Badge';
import Button from '../../../../components/ui/Button/Button';
import EmptyState from '../../../../components/ui/EmptyState';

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
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Tenant</TableHeaderCell>
                  <TableHeaderCell align="center">Status</TableHeaderCell>
                  <TableHeaderCell align="right">Active Clients</TableHeaderCell>
                  <TableHeaderCell align="right">Price/Client</TableHeaderCell>
                  <TableHeaderCell align="right">Monthly Revenue</TableHeaderCell>
                  <TableHeaderCell align="center">Unpaid</TableHeaderCell>
                  <TableHeaderCell align="center">Actions</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedTenants.map((tenant) => (
                  <TableRow key={tenant.tenantId} className="hover:bg-gray-50 dark:hover:bg-slate-700">
                    <TableCell>
                      <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{tenant.tenantName}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">ID: {tenant.tenantId}</p>
                    </TableCell>
                    <TableCell align="center">
                      <StatusBadge
                        status={tenant.status}
                        customMapping={STATUS_BADGE_MAP}
                      />
                    </TableCell>
                    <TableCell align="right">{formatNumber(tenant.activeClients)}</TableCell>
                    <TableCell align="right">{formatCurrency(tenant.pricePerClient, 'KSH', 0)}</TableCell>
                    <TableCell align="right">
                      <p className="text-sm font-bold text-gray-900 dark:text-slate-100">{formatCurrency(tenant.monthlyAmount, 'KSH', 0)}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">{tenant.activeClients} × {tenant.pricePerClient}</p>
                    </TableCell>
                    <TableCell align="center">
                      {(tenant.unpaidCycles ?? 0) > 0 ? (
                        <Badge variant="warning">{tenant.unpaidCycles} unpaid</Badge>
                      ) : (
                        <span className="text-xs text-gray-400 dark:text-slate-500">—</span>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Eye size={16} />}
                        onClick={() => onViewDetails(tenant)}
                      >
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {/* Total row */}
                <TableRow className="bg-gray-50 dark:bg-slate-900/50 border-t-2 border-gray-300 dark:border-slate-600">
                  <TableCell colSpan={4} className="font-semibold">
                    Total Monthly Revenue
                  </TableCell>
                  <TableCell align="right" className="text-lg font-bold text-green-600">
                    {formatCurrency(totalRevenue, 'KSH', 0)}
                  </TableCell>
                  <TableCell />
                  <TableCell />
                </TableRow>
              </TableBody>
            </Table>
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export default TenantRevenueTable;
