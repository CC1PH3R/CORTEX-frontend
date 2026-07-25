import { Receipt } from 'lucide-react';
import { PageHeader, StatCard } from '@/components/ui';
import { useHotspotPurchasesQuery } from '@/hooks/queries';

export default function HotspotPurchases(): React.JSX.Element {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useHotspotPurchasesQuery({ limit: 20, offset: 0 });

  const purchases = data?.purchases ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotspot Purchases"
        subtitle="Captive-portal payments and MAC authorizations"
        color="amber"
        icon={<Receipt size={20} />}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
        <StatCard label="Total purchases" value={isLoading ? '…' : total} />
        <StatCard
          label="Loaded page"
          value={isLoading ? '…' : purchases.length}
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
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-600 px-5 py-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {isLoading || isFetching
              ? 'Connecting to hotspot purchases API…'
              : total === 0
                ? 'No purchases yet'
                : `${total} purchase${total === 1 ? '' : 's'} on record`}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Search, status filters, and re-queue authorize for stuck PAID rows
            land in later milestones.
          </p>
        </div>
      )}
    </div>
  );
}
