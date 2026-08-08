import { useEffect, useMemo, useState } from 'react';
import { DollarSign, Receipt } from 'lucide-react';
import { PageHeader, StatCard } from '@/components/ui';
import { useHotspotPurchasesQuery } from '@/hooks/queries';
import type { HotspotAdminPurchase } from '@/services/admin/hotspot.service';
import { formatCurrency } from '@/utils';
import { normalizeMacAddress } from '@/utils/captivePortalParams';
import { normalizePhoneSearch } from '@/utils/phoneKe';
import HotspotPurchaseDetailModal from './components/HotspotPurchaseDetailModal';
import HotspotPurchasesTable, {
  type HotspotPurchaseFilters,
} from './components/HotspotPurchasesTable';
import { HOTSPOT_COLLECTED_STATUSES } from './components/hotspotPurchaseStatus';

const PAGE_SIZE = 25;

const EMPTY_FILTERS: HotspotPurchaseFilters = {
  status: '',
  phone: '',
  mac: '',
  from: '',
  to: '',
};

function toIsoStartOfDay(dateStr: string): string | undefined {
  if (!dateStr) return undefined;
  const d = new Date(`${dateStr}T00:00:00`);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

function toIsoEndOfDay(dateStr: string): string | undefined {
  if (!dateStr) return undefined;
  const d = new Date(`${dateStr}T23:59:59.999`);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

export default function HotspotPurchases(): React.JSX.Element {
  const [filters, setFilters] = useState<HotspotPurchaseFilters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<HotspotAdminPurchase | null>(null);

  const queryFilters = useMemo(
    () => ({
      status: filters.status || undefined,
      phone: normalizePhoneSearch(filters.phone) || undefined,
      mac: normalizeMacAddress(filters.mac) || undefined,
      from: toIsoStartOfDay(filters.from),
      to: toIsoEndOfDay(filters.to),
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    }),
    [filters, page]
  );

  const { data, isLoading, isError, error, refetch } =
    useHotspotPurchasesQuery(queryFilters);

  const purchases = data?.purchases ?? [];
  const total = data?.total ?? 0;
  const collectedAmount = data?.collected?.amount ?? 0;
  const collectedCount = data?.collected?.count ?? 0;

  // Clamp page when filters shrink the result set (avoid empty page past the end).
  useEffect(() => {
    if (isLoading) return;
    const maxPage = Math.max(1, Math.ceil(total / PAGE_SIZE) || 1);
    if (page > maxPage) setPage(maxPage);
  }, [total, page, isLoading]);

  const handleFiltersChange = (next: HotspotPurchaseFilters) => {
    setFilters(next);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotspot Purchases"
        subtitle="Captive-portal payments and MAC authorizations"
        color="amber"
        icon={<Receipt size={20} />}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
        <StatCard
          label="Money collected"
          value={isLoading ? '…' : formatCurrency(collectedAmount)}
          subLabel={`${collectedCount} paid · ${HOTSPOT_COLLECTED_STATUSES.join(' / ')}`}
          color="green"
          icon={<DollarSign className="w-4 h-4" />}
        />
        <StatCard
          label="Matching purchases"
          value={isLoading ? '…' : total}
          subLabel={filters.status ? `Status: ${filters.status}` : 'Current filters'}
          color="amber"
          icon={<Receipt className="w-4 h-4" />}
        />
        <StatCard
          label="This page"
          value={isLoading ? '…' : purchases.length}
          subLabel={`${PAGE_SIZE} per page`}
          color="gray"
        />
      </div>

      {isError && (
        <div
          className="rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm"
          role="alert"
        >
          <p className="font-medium text-red-700 dark:text-red-400">
            Couldn’t load hotspot purchases
          </p>
          <p className="mt-1 opacity-80">
            {error instanceof Error ? error.message : 'Request failed'}
          </p>
          <button
            type="button"
            className="mt-3 text-sm font-medium underline underline-offset-2"
            onClick={() => void refetch()}
          >
            Try again
          </button>
        </div>
      )}

      {!isError && (
        <HotspotPurchasesTable
          purchases={purchases}
          total={total}
          loading={isLoading}
          page={page}
          pageSize={PAGE_SIZE}
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onPageChange={setPage}
          onView={setSelected}
        />
      )}

      <HotspotPurchaseDetailModal
        purchase={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
