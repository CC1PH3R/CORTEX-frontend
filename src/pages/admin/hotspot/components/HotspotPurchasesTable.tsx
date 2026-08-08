import { useEffect, useState } from 'react';
import { Eye, Receipt } from 'lucide-react';
import { Button, EmptyState, StatusBadge } from '@/components/ui';
import { Pagination, SkeletonTableRows, TableHeaderCell } from '@/components/ui/Table';
import { formatCurrency, formatDate } from '@/utils';
import { displayKenyanMsisdn } from '@/utils/phoneKe';
import type { HotspotAdminPurchase } from '@/services/admin/hotspot.service';
import {
  HOTSPOT_COLLECTED_STATUSES,
  HOTSPOT_PURCHASE_STATUS_MAP,
  HOTSPOT_PURCHASE_STATUS_OPTIONS,
} from './hotspotPurchaseStatus';

const COLLECTED_SET = new Set<string>(HOTSPOT_COLLECTED_STATUSES);

export interface HotspotPurchaseFilters {
  status: string;
  phone: string;
  mac: string;
  from: string;
  to: string;
}

interface HotspotPurchasesTableProps {
  purchases: HotspotAdminPurchase[];
  total: number;
  loading: boolean;
  page: number;
  pageSize: number;
  filters: HotspotPurchaseFilters;
  onFiltersChange: (next: HotspotPurchaseFilters) => void;
  onPageChange: (page: number) => void;
  onView: (purchase: HotspotAdminPurchase) => void;
}

const FILTER_INPUT =
  'text-sm text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-600 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none bg-white dark:bg-slate-800';

export default function HotspotPurchasesTable({
  purchases,
  total,
  loading,
  page,
  pageSize,
  filters,
  onFiltersChange,
  onPageChange,
  onView,
}: HotspotPurchasesTableProps): React.JSX.Element {
  const [phoneDraft, setPhoneDraft] = useState(filters.phone);
  const [macDraft, setMacDraft] = useState(filters.mac);

  useEffect(() => {
    setPhoneDraft(filters.phone);
    setMacDraft(filters.mac);
  }, [filters.phone, filters.mac]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startIndex = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIndex = Math.min(page * pageSize, total);

  const applyTextFilters = () => {
    onFiltersChange({
      ...filters,
      phone: phoneDraft.trim(),
      mac: macDraft.trim(),
    });
  };

  const clearFilters = () => {
    setPhoneDraft('');
    setMacDraft('');
    onFiltersChange({
      status: '',
      phone: '',
      mac: '',
      from: '',
      to: '',
    });
  };

  const hasActiveFilters = Boolean(
    filters.status || filters.phone || filters.mac || filters.from || filters.to
  );

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 space-y-3">
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 min-w-[140px]">
            <span className="text-xs font-medium text-gray-600 dark:text-slate-400">Status</span>
            <select
              value={filters.status}
              onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
              className={FILTER_INPUT}
              disabled={loading}
            >
              {HOTSPOT_PURCHASE_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value || 'all'} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 min-w-[140px] flex-1">
            <span className="text-xs font-medium text-gray-600 dark:text-slate-400">Phone</span>
            <input
              type="search"
              value={phoneDraft}
              onChange={(e) => setPhoneDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyTextFilters();
              }}
              placeholder="07… or 254…"
              className={FILTER_INPUT}
              disabled={loading}
            />
          </label>

          <label className="flex flex-col gap-1 min-w-[160px] flex-1">
            <span className="text-xs font-medium text-gray-600 dark:text-slate-400">MAC</span>
            <input
              type="search"
              value={macDraft}
              onChange={(e) => setMacDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') applyTextFilters();
              }}
              placeholder="AA:BB:CC:DD:EE:FF"
              className={`${FILTER_INPUT} font-mono`}
              disabled={loading}
            />
          </label>

          <label className="flex flex-col gap-1 min-w-[140px]">
            <span className="text-xs font-medium text-gray-600 dark:text-slate-400">From</span>
            <input
              type="date"
              value={filters.from}
              onChange={(e) => onFiltersChange({ ...filters, from: e.target.value })}
              className={FILTER_INPUT}
              disabled={loading}
            />
          </label>

          <label className="flex flex-col gap-1 min-w-[140px]">
            <span className="text-xs font-medium text-gray-600 dark:text-slate-400">To</span>
            <input
              type="date"
              value={filters.to}
              onChange={(e) => onFiltersChange({ ...filters, to: e.target.value })}
              className={FILTER_INPUT}
              disabled={loading}
            />
          </label>

          <div className="flex items-center gap-2 pb-0.5">
            <Button
              variant="outline"
              size="sm"
              onClick={applyTextFilters}
              disabled={loading}
            >
              Search
            </Button>
            {hasActiveFilters ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                disabled={loading}
              >
                Clear
              </Button>
            ) : null}
          </div>
        </div>

        <p className="text-xs text-gray-500 dark:text-slate-400">
          {loading
            ? 'Loading purchases…'
            : `Showing ${startIndex}\u2013${endIndex} of ${total} purchases`}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
            <tr>
              <TableHeaderCell>ID</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Phone</TableHeaderCell>
              <TableHeaderCell>MAC</TableHeaderCell>
              <TableHeaderCell>Amount</TableHeaderCell>
              <TableHeaderCell>Package</TableHeaderCell>
              <TableHeaderCell>Created</TableHeaderCell>
              <TableHeaderCell>Activated / Expires</TableHeaderCell>
              <TableHeaderCell>Actions</TableHeaderCell>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
            {loading ? (
              <SkeletonTableRows rowCount={8} columnCount={9} />
            ) : purchases.length === 0 ? (
              <tr>
                <td colSpan={9}>
                  <EmptyState
                    icon={<Receipt className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
                    title="No purchases found"
                    description={
                      hasActiveFilters
                        ? 'No purchases match your filters.'
                        : 'Hotspot purchases will appear here after captive-portal payments.'
                    }
                  />
                </td>
              </tr>
            ) : (
              purchases.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onView(row)}
                  className="hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-600 dark:text-slate-400">
                    {row.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge
                      status={String(row.status).toUpperCase()}
                      size="sm"
                      customMapping={HOTSPOT_PURCHASE_STATUS_MAP}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900 dark:text-slate-100">
                    {displayKenyanMsisdn(row.phoneNumber)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-600 dark:text-slate-400">
                    {row.macAddress}
                  </td>
                  <td
                    className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${
                      COLLECTED_SET.has(String(row.status).toUpperCase())
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-gray-500 dark:text-slate-500'
                    }`}
                  >
                    {formatCurrency(row.amount, 'KES')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-slate-100">
                    {row.package?.name || `Package #${row.packageId}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-slate-400">
                    {formatDate(row.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-slate-400">
                    <div>
                      {row.activatedAt ? formatDate(row.activatedAt) : '—'}
                    </div>
                    <div className="text-xs opacity-70">
                      {row.expiresAt ? `exp ${formatDate(row.expiresAt)}` : '—'}
                    </div>
                  </td>
                  <td
                    className="px-6 py-4 whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button variant="ghost" size="sm" onClick={() => onView(row)}>
                      <Eye size={14} />
                      View
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={total}
          itemsPerPage={pageSize}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
