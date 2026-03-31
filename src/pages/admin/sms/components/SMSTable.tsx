import { useState, useMemo } from 'react';
import { Mail } from 'lucide-react';
import { Badge } from '../../../../components/ui/Badge';
import { TableHeaderCell, Pagination, SkeletonTableRows } from '../../../../components/ui/Table';
import SearchInput from '../../../../components/ui/SearchInput';
import EmptyState from '../../../../components/ui/EmptyState';
import useSorting from '../../../../hooks/useSorting';
import usePagination from '../../../../hooks/usePagination';
import useSearch from '../../../../hooks/useSearch';
import { formatDate } from '../../../../utils/formatters';
import type { BadgeVariant } from '../../../../components/ui/Badge/Badge';

const STATUS_CONFIG = {
  SENT:   { variant: 'success', label: 'Sent' },
  FAILED: { variant: 'danger',  label: 'Failed' },
} as const satisfies Record<string, { variant: BadgeVariant; label: string }>;

export default function SMSTable({ messages = [], loading = false }: { messages?: { id: number; recipient: string; message: string; status: string; createdAt: string }[]; loading?: boolean }) {
  const [statusFilter, setStatusFilter] = useState('all');

  const { searchTerm, setSearchTerm, clearSearch, filteredData: searched } = useSearch(
    messages,
    ['recipient', 'message']
  );

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return searched;
    return searched.filter(m => m.status === statusFilter);
  }, [searched, statusFilter]);

  const { sortedData, sortKey, sortDirection, handleSort } = useSorting(filtered, 'createdAt', 'desc');

  const { currentPage, totalPages, startIndex, endIndex, goToPage, itemsPerPage } =
    usePagination(sortedData?.length || 0, 20);

  const paginatedData = useMemo(
    () => (sortedData || []).slice(startIndex, endIndex),
    [sortedData, startIndex, endIndex]
  );

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); goToPage(1); }}
            onClear={() => { clearSearch(); goToPage(1); }}
            placeholder="Search recipient or message..."
            disabled={loading}
            className="flex-1 min-w-40"
          />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); goToPage(1); }}
            className="text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-slate-800"
          >
            <option value="all">All Statuses</option>
            <option value="SENT">Sent</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          {loading
            ? 'Loading messages...'
            : `Showing ${Math.min(startIndex + 1, sortedData?.length || 0)}–${Math.min(endIndex, sortedData?.length || 0)} of ${sortedData?.length || 0} messages`
          }
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
            <tr>
              <TableHeaderCell sortable sortKey="recipient" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Recipient</TableHeaderCell>
              <TableHeaderCell>Message</TableHeaderCell>
              <TableHeaderCell sortable sortKey="status" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Status</TableHeaderCell>
              <TableHeaderCell sortable sortKey="createdAt" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Sent</TableHeaderCell>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
            {loading ? (
              <SkeletonTableRows rowCount={10} columnCount={4} />
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={4}>
                  <EmptyState
                    icon={<Mail className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
                    title="No SMS messages found."
                    description={searchTerm ? 'No messages match your search.' : 'Sent SMS messages will appear here.'}
                  />
                </td>
              </tr>
            ) : (
              paginatedData.map((sms) => {
                const cfg = STATUS_CONFIG[sms.status as keyof typeof STATUS_CONFIG] || { variant: 'default' as BadgeVariant, label: sms.status };
                return (
                  <tr key={sms.id} className="hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                    <td className="px-5 py-3 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-slate-100">
                      {sms.recipient}
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-700 dark:text-slate-300 max-w-md">
                      <p className="line-clamp-2">{sms.message}</p>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <Badge variant={cfg.variant}>{cfg.label}</Badge>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-sm text-gray-500 dark:text-slate-400">
                      {formatDate(sms.createdAt)}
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
