import { useMemo, useState } from 'react';
import { Calendar, RotateCcw } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/tables';
import { Badge, Button, EmptyState } from '@/components/ui';
import useToast from '@/hooks/useToast';
import ReconciliationService from '@/services/admin/reconciliation.service';
import { formatDate, getDaysRemaining } from '@/utils/formatters';
import type { BadgeVariant } from '@/components/ui';
import type { Subscription } from '@/types/models';

const STATUS_CONFIG: Record<string, { variant: BadgeVariant; label: string }> = {
  ACTIVE:             { variant: 'success', label: 'Active' },
  PENDING_ACTIVATION: { variant: 'warning', label: 'Pending Activation' },
  ACTIVATION_BLOCKED: { variant: 'danger', label: 'Activation Blocked' },
  EXPIRED:            { variant: 'default', label: 'Expired' },
};

export default function SubscriptionTable({
  subscriptions, loading,
  statusFilter, onStatusChange,
  dateRange, onDateRangeChange,
  customStartDate, onCustomStartChange,
  customEndDate, onCustomEndChange,
  onRefresh,
}: {
  subscriptions: Subscription[];
  loading: boolean;
  statusFilter: string;
  onStatusChange: (v: string) => void;
  dateRange: string;
  onDateRangeChange: (v: string) => void;
  customStartDate: string;
  onCustomStartChange: (v: string) => void;
  customEndDate: string;
  onCustomEndChange: (v: string) => void;
  onRefresh?: () => Promise<boolean | void>;
}) {
  const toast = useToast();
  const [retryingIds, setRetryingIds] = useState<Set<number>>(() => new Set());
  const safeData = useMemo(
    () => (Array.isArray(subscriptions) ? subscriptions : []),
    [subscriptions]
  );

  const handleRetryActivation = async (subscriptionId: number) => {
    setRetryingIds((prev) => new Set(prev).add(subscriptionId));
    try {
      const response = await ReconciliationService.retrySubscriptionActivation(subscriptionId);
      const refreshOk = (await onRefresh?.()) !== false;

      if (response.data?.success) {
        if (refreshOk) {
          toast.success('Subscription activated successfully');
        } else {
          toast.error('Activation succeeded but the list could not be refreshed — reload the page');
        }
      } else {
        toast.error(response.data?.data?.error || response.data?.error || 'Activation retry failed');
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      toast.error(err.response?.data?.error || 'Failed to retry activation');
    } finally {
      setRetryingIds((prev) => {
        const next = new Set(prev);
        next.delete(subscriptionId);
        return next;
      });
    }
  };

  const columns = useMemo<DataTableColumn<Subscription>[]>(() => [
    {
      key: 'client.account',
      label: 'Account',
      sortable: true,
      className: 'whitespace-nowrap font-medium',
      render: (sub) => sub.client?.account || 'N/A',
    },
    {
      key: 'client.username',
      label: 'Username',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (sub) => (
        <div>
          <div className="text-sm font-medium text-gray-900 dark:text-slate-100">{sub.client?.username || 'N/A'}</div>
          {sub.client?.phone && <div className="text-xs text-gray-500 dark:text-slate-400">{sub.client.phone}</div>}
        </div>
      ),
    },
    {
      key: 'package.profileName',
      label: 'Package',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (sub) => (
        <div>
          <div className="text-sm text-gray-900 dark:text-slate-100">{sub.package?.profileName || 'N/A'}</div>
          {sub.package?.speed && <div className="text-xs text-gray-500 dark:text-slate-400">{sub.package.speed} Mbps</div>}
        </div>
      ),
    },
    {
      key: 'startDate',
      label: 'Start Date',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (sub) => formatDate(sub.startDate, 'short'),
    },
    {
      key: 'endDate',
      label: 'End Date',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (sub) => formatDate(sub.endDate, 'short'),
    },
    {
      key: 'daysRemaining',
      label: 'Days Remaining',
      sortable: true,
      sortKey: 'endDate',
      className: 'whitespace-nowrap',
      render: (sub) => {
        const daysRemaining = getDaysRemaining(sub.endDate);
        const isExpiringSoon = daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0;
        if (daysRemaining === null) return <span className="text-gray-400 dark:text-slate-500">—</span>;
        if (daysRemaining <= 0) return <span className="text-gray-500 dark:text-slate-400">Expired</span>;
        return (
          <span className={isExpiringSoon ? 'text-amber-600 font-medium' : 'text-gray-900 dark:text-slate-100'}>
            {daysRemaining} days
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (sub) => {
        const statusCfg = STATUS_CONFIG[sub.status] || { variant: 'default', label: sub.status || 'UNKNOWN' };
        return (
          <div>
            <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
            {sub.status === 'ACTIVATION_BLOCKED' && sub.activationError && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1 max-w-xs truncate" title={sub.activationError}>
                {sub.activationError}
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'whitespace-nowrap',
      render: (sub) => (
        <>
          {sub.status === 'ACTIVATION_BLOCKED' && (
            <Button
              size="sm"
              variant="secondary"
              loading={retryingIds.has(sub.id)}
              icon={<RotateCcw size={14} />}
              onClick={() => handleRetryActivation(sub.id)}
            >
              Retry
            </Button>
          )}
        </>
      ),
    },
  ], [retryingIds]);

  return (
    <DataTable
      columns={columns}
      data={safeData}
      loading={loading}
      searchable
      searchFields={['client.account', 'client.username', 'client.phone', 'package.profileName', 'status']}
      searchPlaceholder="Search account, username, package..."
      pageSize={10}
      initialSort={{ key: 'createdAt', direction: 'desc' }}
      toolbarContent={(
        <>
          {onStatusChange && (
            <select
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
              className="text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-slate-800"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="EXPIRED">Expired</option>
              <option value="PENDING_ACTIVATION">Pending Activation</option>
              <option value="ACTIVATION_BLOCKED">Activation Blocked</option>
            </select>
          )}
          {onDateRangeChange && (
            <select
              value={dateRange}
              onChange={(e) => onDateRangeChange(e.target.value)}
              className="text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-slate-800"
            >
              <option value="current_month">Current Month</option>
              <option value="last_month">Last Month</option>
              <option value="last_3_months">Last 3 Months</option>
              <option value="custom">Custom Range</option>
              <option value="all">All Time</option>
            </select>
          )}
          {dateRange === 'custom' && onCustomStartChange && (
            <>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => onCustomStartChange(e.target.value)}
                className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
              <span className="text-xs text-gray-400 dark:text-slate-500">to</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => onCustomEndChange(e.target.value)}
                className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </>
          )}
        </>
      )}
      rowClassName={(sub) => {
        const daysRemaining = getDaysRemaining(sub.endDate);
        const isExpiringSoon = daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0;
        if (sub.status === 'ACTIVE' && !isExpiringSoon) {
          return 'bg-green-50/50 dark:bg-green-900/10 hover:bg-green-50 dark:hover:bg-green-900/15';
        }
        if (isExpiringSoon) {
          return 'bg-amber-50/70 dark:bg-amber-900/10 hover:bg-amber-50 dark:hover:bg-amber-900/15';
        }
        return '';
      }}
      emptyState={(
        <EmptyState
          icon={<Calendar className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
          title="No subscriptions found"
          description="Subscriptions will appear here when payments are processed."
        />
      )}
      getRowKey={(sub) => sub.id}
    />
  );
}
