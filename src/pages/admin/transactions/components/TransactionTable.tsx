import { useState, useMemo, useEffect } from 'react';
import { CheckCircle, Clock, Wallet, AlertCircle, Wrench, History } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import { Badge } from '../../../../components/ui/Badge';
import { TableHeaderCell, Pagination } from '../../../../components/ui/Table';
import SearchInput from '../../../../components/ui/SearchInput';
import SkeletonTableRows from '../../../../components/ui/Table/SkeletonTableRows';
import useSearch from '../../../../hooks/useSearch';
import useSorting from '../../../../hooks/useSorting';
import usePagination from '../../../../hooks/usePagination';
import { formatDate, formatCurrency } from '@/utils/formatters';
import type { BadgeVariant } from '../../../../components/ui/Badge/Badge';
import type { ReactNode } from 'react';

const ITEMS_PER_PAGE = 50;

const STATUS_CONFIG = {
  COMPLETED:         { variant: 'success', icon: <CheckCircle size={12} />, label: 'Completed' },
  APPLIED_TO_CREDIT: { variant: 'info',    icon: <Wallet size={12} />,      label: 'Applied to Credit' },
  PENDING:           { variant: 'warning', icon: <Clock size={12} />,        label: 'Pending' },
  STUCK:             { variant: 'danger',  icon: <AlertCircle size={12} />,  label: 'Stuck' },
} as const satisfies Record<string, { variant: BadgeVariant; icon: ReactNode; label: string }>;

const _statusConfigTypeGuard: Record<string, { variant: BadgeVariant; icon: ReactNode; label: string }> = STATUS_CONFIG;

export type TransactionRow = {
  id: number;
  createdAt: string;
  mpesaCode: string;
  amount: number;
  billRefNumber: string | null;
  correctedBillRefNumber: string | null;
  phone: string | null;
  name: string;
  status: 'COMPLETED' | 'APPLIED_TO_CREDIT' | 'PENDING' | 'STUCK' | string;
  corrections?: unknown[];
};

export default function TransactionTable({ transactions = [], onFixPayment, onViewHistory, initialFilter, loading }: { transactions?: TransactionRow[]; onFixPayment?: (payment: TransactionRow) => void; onViewHistory?: (payment: TransactionRow) => void; initialFilter?: string; loading?: boolean }) {
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const validTabs = new Set(['all', 'completed', 'pending', 'stuck']);
    if (!initialFilter) { setActiveTab('all'); return; }
    if (validTabs.has(initialFilter)) setActiveTab(initialFilter);
  }, [initialFilter]);

  const tabCounts = useMemo(() => ({
    all:       transactions.length,
    completed: transactions.filter((t) => t.status === 'COMPLETED').length,
    applied:   transactions.filter((t) => t.status === 'APPLIED_TO_CREDIT').length,
    pending:   transactions.filter((t) => t.status === 'PENDING').length,
    stuck:     transactions.filter((t) => t.status === 'STUCK').length,
  }), [transactions]);

  const tabFiltered = useMemo(() => {
    switch (activeTab) {
      case 'completed': return transactions.filter((t) => t.status === 'COMPLETED' || t.status === 'APPLIED_TO_CREDIT');
      case 'pending':   return transactions.filter((t) => t.status === 'PENDING');
      case 'stuck':     return transactions.filter((t) => t.status === 'STUCK');
      default:          return transactions;
    }
  }, [transactions, activeTab]);

  const { searchTerm, setSearchTerm, clearSearch, filteredData: searchedData } = useSearch(
    tabFiltered,
    ['mpesaCode', 'phone', 'billRefNumber', 'correctedBillRefNumber', 'name', 'status']
  );

  const { sortedData, sortKey, sortDirection, handleSort } = useSorting(
    searchedData,
    'createdAt',
    'desc'
  );

  const { currentPage, totalPages, startIndex, endIndex, goToPage } = usePagination(
    sortedData?.length || 0,
    ITEMS_PER_PAGE
  );

  const paginatedData = useMemo(
    () => (sortedData || []).slice(startIndex, endIndex),
    [sortedData, startIndex, endIndex]
  );

  const tabs = [
    { id: 'all',       label: 'All',       count: tabCounts.all },
    { id: 'completed', label: 'Completed', count: tabCounts.completed + tabCounts.applied },
    { id: 'pending',   label: 'Pending',   count: tabCounts.pending },
    { id: 'stuck',     label: 'Stuck',     count: tabCounts.stuck, alert: true },
  ];

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow">
      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-slate-700">
        <div className="flex gap-6 px-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); goToPage(1); }}
              disabled={loading}
              className={`
                py-4 px-2 border-b-2 font-medium text-sm transition-colors
                ${activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 dark:text-slate-400 hover:text-gray-900 hover:border-gray-300'
                }
                ${loading ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className={`
                  ml-2 px-2 py-0.5 rounded-full text-xs
                  ${activeTab === tab.id
                    ? tab.alert ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400'
                  }
                `}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Count */}
      <div className="p-4 border-b border-gray-200 dark:border-slate-700 space-y-2">
        <SearchInput
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); goToPage(1); }}
          onClear={() => { clearSearch(); goToPage(1); }}
          placeholder="Search by M-Pesa code, phone, bill ref, name or status..."
          disabled={loading}
        />
        <p className="text-sm text-gray-600 dark:text-slate-400">
          {loading
            ? 'Loading transactions...'
            : `Showing ${paginatedData.length} of ${sortedData?.length || 0} transactions${searchTerm ? ` (filtered from ${tabFiltered.length} in ${activeTab})` : ''}`
          }
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
            <tr>
              <TableHeaderCell sortable sortKey="createdAt" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Date</TableHeaderCell>
              <TableHeaderCell>M-Pesa Code</TableHeaderCell>
              <TableHeaderCell sortable sortKey="amount" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Amount</TableHeaderCell>
              <TableHeaderCell>Bill Ref</TableHeaderCell>
              <TableHeaderCell>Phone</TableHeaderCell>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell sortable sortKey="status" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Status</TableHeaderCell>
              <TableHeaderCell>Actions</TableHeaderCell>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
            {loading ? (
              <SkeletonTableRows rowCount={10} columnCount={8} />
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-gray-500 dark:text-slate-400">
                  {searchTerm
                    ? 'No transactions found matching your search'
                    : `No ${activeTab} transactions`
                  }
                </td>
              </tr>
            ) : (
              paginatedData.map((txn) => (
                <tr key={txn.id} className="hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-slate-100">
                    {formatDate(txn.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-slate-400 font-mono">
                    {txn.mpesaCode}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-slate-100">
                    {formatCurrency(txn.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="space-y-1">
                      {txn.correctedBillRefNumber ? (
                        <>
                          <div className="text-gray-400 dark:text-slate-500 line-through text-xs font-mono">{txn.billRefNumber}</div>
                          <div className="text-green-700 font-mono font-medium">{txn.correctedBillRefNumber}</div>
                        </>
                      ) : (
                        <span className="text-gray-900 dark:text-slate-100 font-mono">{txn.billRefNumber || 'N/A'}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-slate-400">
                    {txn.phone || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-slate-100">
                    {txn.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {(() => {
                      const cfg = STATUS_CONFIG[txn.status as keyof typeof STATUS_CONFIG];
                      return cfg ? (
                        <Badge variant={cfg.variant} icon={cfg.icon}>{cfg.label}</Badge>
                      ) : (
                        <Badge variant="default">{txn.status}</Badge>
                      );
                    })()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {txn.status === 'STUCK' && (
                        <Button size="sm" variant="primary" onClick={() => onFixPayment?.(txn)}>
                          <Wrench size={14} />
                          Fix
                        </Button>
                      )}
                      {txn.corrections && txn.corrections.length > 0 && (
                        <Button size="sm" variant="outline" onClick={() => onViewHistory?.(txn)}>
                          <History size={14} />
                          History
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={sortedData?.length || 0}
          itemsPerPage={ITEMS_PER_PAGE}
          onPageChange={goToPage}
        />
      )}
    </div>
  );
}
