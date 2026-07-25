import { Wifi } from 'lucide-react';
import { PageHeader, StatCard } from '@/components/ui';
import { useHotspotPackagesQuery } from '@/hooks/queries';

export default function HotspotPackages(): React.JSX.Element {
  const { data: packages = [], isLoading, isError, error, refetch, isFetching } =
    useHotspotPackagesQuery(true);

  const activeCount = packages.filter((p) => p.isActive).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotspot Packages"
        subtitle="Plans sold on the captive portal (separate from PPPoE packages)"
        color="amber"
        icon={<Wifi size={20} />}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
        <StatCard label="Total plans" value={isLoading ? '…' : packages.length} />
        <StatCard label="Active" value={isLoading ? '…' : activeCount} />
        <StatCard
          label="Disabled"
          value={isLoading ? '…' : packages.length - activeCount}
        />
      </div>

      {isError && (
        <div
          className="rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm"
          role="alert"
        >
          <p className="font-medium text-red-700 dark:text-red-400">
            Couldn’t load hotspot packages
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
              ? 'Connecting to hotspot package API…'
              : packages.length === 0
                ? 'No hotspot packages yet'
                : `${packages.length} package${packages.length === 1 ? '' : 's'} loaded from API`}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Create, edit, and soft-disable plans land in the next milestone. PPPoE
            packages under <span className="font-medium">Packages</span> are
            unchanged.
          </p>
        </div>
      )}
    </div>
  );
}
