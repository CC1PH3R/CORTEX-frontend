import { AlertCircle, CheckCircle, Edit2, Wallet } from 'lucide-react';
import type { DataTableColumn } from '@/components/tables';
import { Badge, Button, GraceStatusBadge } from '@/components/ui';
import { formatCurrency, formatDate } from '@/utils';
import type { Client, Package } from '@/types/models';

function getRouterStatusBadge(status: string) {
  const statusLower = status?.toLowerCase();
  if (statusLower === 'enabled') {
    return <Badge variant="success" size="sm" icon={<CheckCircle size={12} />}>Enabled</Badge>;
  }
  if (statusLower === 'disabled') {
    return <Badge variant="danger" size="sm" icon={<AlertCircle size={12} />}>Disabled</Badge>;
  }
  return <Badge variant="default" size="sm" icon={<AlertCircle size={12} />}>Unknown</Badge>;
}

function getPackageDisplayName(pkg: Package | null | undefined) {
  if (!pkg) return 'No Package';
  return pkg.displayName || pkg.profileName || 'Unknown Package';
}

export function getClientTableColumns(
  loadingEdit: boolean | undefined,
  onEditClient: ((clientId: number) => void) | undefined
): DataTableColumn<Client>[] {
  return [
    { key: 'account', label: 'Account', sortable: true, className: 'whitespace-nowrap font-medium' },
    {
      key: 'username',
      label: 'Username',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (client) => client.username || 'N/A',
    },
    {
      key: 'phone',
      label: 'Phone',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (client) => client.phone || 'N/A',
    },
    {
      key: 'location',
      label: 'Location',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (client) => client.location || 'N/A',
    },
    {
      key: 'package.displayName',
      label: 'Package',
      className: 'whitespace-nowrap',
      render: (client) => (
        <div>
          <div className="text-sm text-gray-900 dark:text-slate-100">{getPackageDisplayName(client.package)}</div>
          {client.package && client.package.price > 0 && (
            <div className="text-xs text-gray-500 dark:text-slate-400">{formatCurrency(client.package.price)}</div>
          )}
        </div>
      ),
    },
    {
      key: 'subscription.0.startDate',
      label: 'Sub Start',
      sortable: true,
      sortKey: 'subscription.0.startDate',
      className: 'whitespace-nowrap',
      render: (client) =>
        client.subscription && client.subscription.length > 0
          ? formatDate(client.subscription[0].startDate, 'short')
          : 'N/A',
    },
    {
      key: 'subscription.0.endDate',
      label: 'Sub End',
      sortable: true,
      sortKey: 'subscription.0.endDate',
      className: 'whitespace-nowrap',
      render: (client) =>
        client.subscription && client.subscription.length > 0
          ? formatDate(client.subscription[0].endDate, 'short')
          : 'N/A',
    },
    {
      key: 'creditBalance',
      label: 'Credit Balance',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (client) => (
        <div className="flex items-center gap-2">
          <span className={`text-sm font-semibold ${client.creditBalance > 0 ? 'text-green-600' : 'text-gray-500 dark:text-slate-400'}`}>
            {formatCurrency(client.creditBalance)}
          </span>
          {client.creditBalance > 0 && <Wallet size={14} className="text-green-600" />}
        </div>
      ),
    },
    {
      key: 'graceUntil',
      label: 'Grace Status',
      className: 'whitespace-nowrap',
      render: (client) => (
        <GraceStatusBadge
          graceUntil={client.graceUntil}
          graceDaysGranted={client.graceDaysGranted}
        />
      ),
    },
    {
      key: 'routerStatus',
      label: 'Router Status',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (client) => getRouterStatusBadge(client.routerStatus),
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'whitespace-nowrap',
      render: (client) => (
        <div onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="sm" disabled={loadingEdit} onClick={() => onEditClient?.(client.id)}>
            <Edit2 size={14} />
            Edit
          </Button>
        </div>
      ),
    },
  ];
}
