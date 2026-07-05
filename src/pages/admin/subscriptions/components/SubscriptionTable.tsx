import { useMemo, useState } from 'react';
import { Calendar, RotateCcw } from 'lucide-react';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import { TableHeaderCell, Pagination, SkeletonTableRows } from '../../../../components/ui/Table';
import SearchInput from '../../../../components/ui/SearchInput';
import EmptyState from '../../../../components/ui/EmptyState';
import useSorting from '../../../../hooks/useSorting';
import usePagination from '../../../../hooks/usePagination';
import useSearch from '../../../../hooks/useSearch';
import { formatDate, getDaysRemaining } from '../../../../utils/formatters';
import ReconciliationService from '../../../../services/admin/reconciliation.service';
import useToast from '../../../../hooks/useToast';

import type { Subscription } from '../../../../types/models';
import type { BadgeVariant } from '../../../../components/ui/Badge/Badge';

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

  const { searchTerm, setSearchTerm, clearSearch, filteredData: searchedData } = useSearch(
    safeData,
    ['client.account', 'client.username', 'client.phone', 'package.profileName', 'status']
  );

  const { sortedData, sortKey, sortDirection, handleSort } = useSorting(
    searchedData,
    'createdAt',
    'desc'
  );

  const { currentPage, totalPages, startIndex, endIndex, goToPage, itemsPerPage, setPageSize } =
    usePagination(sortedData?.length || 0, 10);

  const paginatedData = useMemo(
    () => (sortedData || []).slice(startIndex, endIndex),
    [sortedData, startIndex, endIndex]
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

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
      {/* Header toolbar */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); goToPage(1); }}
            onClear={() => { clearSearch(); goToPage(1); }}
            placeholder="Search account, username, package..."
            disabled={loading}
            className="flex-1 min-w-40"
          />
          {onStatusChange && (
            <select
              value={statusFilter}
              onChange={(e) => { onStatusChange(e.target.value); goToPage(1); }}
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
              onChange={(e) => { onDateRangeChange(e.target.value); goToPage(1); }}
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
              <input type="date" value={customStartDate} onChange={(e) => onCustomStartChange(e.target.value)}
                className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
              <span className="text-xs text-gray-400 dark:text-slate-500">to</span>
              <input type="date" value={customEndDate} onChange={(e) => onCustomEndChange(e.target.value)}
                className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
            </>
          )}
        </div>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          {loading
            ? 'Loading subscriptions...'
            : `Showing ${Math.min(startIndex + 1, sortedData?.length || 0)}–${Math.min(endIndex, sortedData?.length || 0)} of ${sortedData?.length || 0} subscriptions`
          }
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
            <tr>
              <TableHeaderCell sortable sortKey="client.account" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Account</TableHeaderCell>
              <TableHeaderCell sortable sortKey="client.username" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Username</TableHeaderCell>
              <TableHeaderCell sortable sortKey="package.profileName" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Package</TableHeaderCell>
              <TableHeaderCell sortable sortKey="startDate" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Start Date</TableHeaderCell>
              <TableHeaderCell sortable sortKey="endDate" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>End Date</TableHeaderCell>
              <TableHeaderCell sortable sortKey="daysRemaining" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Days Remaining</TableHeaderCell>
              <TableHeaderCell sortable sortKey="status" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Status</TableHeaderCell>
              <TableHeaderCell>Actions</TableHeaderCell>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
            {loading ? (
              <SkeletonTableRows rowCount={10} columnCount={8} />
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <EmptyState
                    icon={<Calendar className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
                    title="No subscriptions found"
                    description={
                      searchTerm
                        ? 'No subscriptions match your search criteria.'
                        : 'Subscriptions will appear here when payments are processed.'
                    }
                  />
                </td>
              </tr>
            ) : (
paginatedData.map((sub: Subscription) => {
                  const daysRemaining = getDaysRemaining(sub.endDate);
                  const isExpiringSoon = daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0;
                  const statusCfg = STATUS_CONFIG[sub.status] || { variant: 'default', label: sub.status || 'UNKNOWN' };

                return (
                  <tr key={sub.id} className={`transition-colors ${
                      sub.status === 'ACTIVE' && !isExpiringSoon
                        ? 'bg-green-50/50 dark:bg-green-900/10 hover:bg-green-50 dark:hover:bg-green-900/15'
                        : isExpiringSoon
                          ? 'bg-amber-50/70 dark:bg-amber-900/10 hover:bg-amber-50 dark:hover:bg-amber-900/15'
                          : 'hover:bg-gray-50 dark:hover:bg-slate-700'
                    }`}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-slate-100">
                      {sub.client?.account || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-slate-100">{sub.client?.username || 'N/A'}</div>
                      {sub.client?.phone && <div className="text-xs text-gray-500 dark:text-slate-400">{sub.client.phone}</div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-slate-100">{sub.package?.profileName || 'N/A'}</div>
                      {sub.package?.speed && <div className="text-xs text-gray-500 dark:text-slate-400">{sub.package.speed} Mbps</div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-slate-100">
                      {formatDate(sub.startDate, 'short')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-slate-100">
                      {formatDate(sub.endDate, 'short')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {daysRemaining !== null ? (
                        daysRemaining > 0 ? (
                          <span className={isExpiringSoon ? 'text-amber-600 font-medium' : 'text-gray-900 dark:text-slate-100'}>
                            {daysRemaining} days
                          </span>
                        ) : (
                          <span className="text-gray-500 dark:text-slate-400">Expired</span>
                        )
                      ) : (
                        <span className="text-gray-400 dark:text-slate-500">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
                      {sub.status === 'ACTIVATION_BLOCKED' && sub.activationError && (
                        <p className="text-xs text-red-600 dark:text-red-400 mt-1 max-w-xs truncate" title={sub.activationError}>
                          {sub.activationError}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {sub.status === 'ACTIVATION_BLOCKED' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={retryingIds.has(sub.id)}
                          onClick={() => handleRetryActivation(sub.id)}
                        >
                          <RotateCcw size={14} className={retryingIds.has(sub.id) ? 'animate-spin' : ''} />
                          Retry
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={sortedData?.length || 0}
          itemsPerPage={itemsPerPage}
          onPageChange={goToPage}
        />
      )}
    </div>
  );
}
