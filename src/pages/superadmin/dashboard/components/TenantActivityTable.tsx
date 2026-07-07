import { useNavigate } from 'react-router-dom';
import { ExternalLink, TrendingUp, TrendingDown } from 'lucide-react';
import {
  Table, TableHeader, TableHeaderCell, TableBody, TableRow, TableCell
} from '../../../../components/ui/Table';
import StatusBadge from '../../../../components/ui/Badge/StatusBadge';
import EmptyState from '../../../../components/ui/EmptyState';
import { formatNumber, formatCurrency } from '@/utils/formatters';
import Button from '../../../../components/ui/Button/Button';

// Extend StatusBadge with tenant-specific statuses not in the default map
const TENANT_STATUS_MAP = {
  SUSPENDED: { variant: 'warning', label: 'Suspended' },
};

const HEADERS = [
  { label: 'Tenant',           align: 'left' as const   },
  { label: 'Status',           align: 'center' as const },
  { label: 'Active Clients',   align: 'right' as const  },
  { label: 'Price/Client',     align: 'right' as const  },
  { label: 'Monthly Revenue',  align: 'right' as const  },
  { label: 'Actions',          align: 'center' as const },
];

const getRevenueTrend = (current: number, previous: number) => {
  if (!previous || previous === 0) return null;
  return (((current - previous) / previous) * 100).toFixed(1);
};

const TenantActivityTable = ({ tenants }: { tenants?: { tenantId: number; tenantName: string; status: string; activeClients: number; pricePerClient: number; monthlyAmount: number; previousMonthAmount?: number }[] }) => {
  const navigate = useNavigate();

  if (!tenants || tenants.length === 0) {
    return <EmptyState title="No tenant data available" variant="empty" />;
  }

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            {HEADERS.map(({ label, align }) => (
              <TableHeaderCell key={label} align={align}>{label}</TableHeaderCell>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {tenants.slice(0, 10).map((tenant) => {
            const trend = getRevenueTrend(tenant.monthlyAmount, tenant.previousMonthAmount ?? 0);

            return (
              <TableRow key={tenant.tenantId}>
                {/* Tenant Name */}
                <TableCell>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-800 dark:text-slate-200">{tenant.tenantName}</span>
                    <span className="text-xs text-gray-500 dark:text-slate-400">ID: {tenant.tenantId}</span>
                  </div>
                </TableCell>

                {/* Status */}
                <TableCell align="center">
                  <StatusBadge status={tenant.status} customMapping={TENANT_STATUS_MAP} />
                </TableCell>

                {/* Active Clients */}
                <TableCell align="right">
                  <span className="font-medium">{formatNumber(tenant.activeClients)}</span>
                </TableCell>

                {/* Price Per Client */}
                <TableCell align="right">
                  {formatCurrency(tenant.pricePerClient, 'KSH', 0)}
                </TableCell>

                {/* Monthly Revenue + Trend */}
                <TableCell align="right">
                  <div className="flex items-center justify-end gap-2">
                    <span className="font-medium">{formatCurrency(tenant.monthlyAmount, 'KSH', 0)}</span>
                    {trend && (
                      <div className={`flex items-center gap-1 text-xs ${
                        parseFloat(trend) > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {parseFloat(trend) > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        <span>{Math.abs(Number(trend))}%</span>
                      </div>
                    )}
                  </div>
                </TableCell>

                {/* Actions */}
                <TableCell align="center">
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
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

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
