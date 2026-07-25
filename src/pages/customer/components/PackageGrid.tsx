import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchHotspotPackages,
  HotspotCustomerApiError,
  type HotspotPackage,
} from '../../../services/hotspotCustomer.service';
import PackageCard from './PackageCard';

type PackagesState =
  | { status: 'loading' }
  | { status: 'ok'; packages: HotspotPackage[] }
  | { status: 'error'; message: string };

interface PackageGridProps {
  /** Optional — wired in M3 for purchase selection. */
  selectedPackageId?: number | null;
  onSelectPackage?: (pkg: HotspotPackage) => void;
}

export default function PackageGrid({
  selectedPackageId = null,
  onSelectPackage,
}: PackageGridProps): React.JSX.Element {
  const [state, setState] = useState<PackagesState>({ status: 'loading' });
  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState({ status: 'loading' });
    try {
      const packages = await fetchHotspotPackages(controller.signal);
      if (controller.signal.aborted) return;
      setState({ status: 'ok', packages });
    } catch (err) {
      if (controller.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) {
        return;
      }
      const message =
        err instanceof HotspotCustomerApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Failed to load packages';
      setState({ status: 'error', message });
    }
  }, []);

  useEffect(() => {
    void load();
    return () => {
      abortRef.current?.abort();
    };
  }, [load]);

  if (state.status === 'loading') {
    return (
      <section aria-label="Packages" aria-busy="true" className="space-y-3">
        <p className="text-sm opacity-70">Loading packages…</p>
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-24 rounded-xl border border-black/5 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.04] animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  if (state.status === 'error') {
    return (
      <section aria-label="Packages" className="space-y-3">
        <div
          className="rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm"
          role="alert"
        >
          <p className="font-medium text-red-700 dark:text-red-400">
            Couldn’t load packages
          </p>
          <p className="mt-1 opacity-80">{state.message}</p>
          <button
            type="button"
            className="mt-3 min-h-11 px-3 text-sm font-medium underline underline-offset-2 opacity-90 hover:opacity-100 touch-manipulation"
            onClick={() => void load()}
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  if (state.packages.length === 0) {
    return (
      <section
        aria-label="Packages"
        className="rounded-xl border border-dashed border-black/15 dark:border-white/15 px-4 py-10 text-center"
      >
        <p className="text-sm font-medium">No packages yet</p>
        <p className="mt-1 text-xs opacity-60">
          This network hasn’t published hotspot plans. Check back soon.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Packages" className="space-y-3">
      <h2 className="text-sm font-medium opacity-70">Choose a package</h2>
      <ul className="space-y-3 list-none p-0 m-0">
        {state.packages.map((pkg) => (
          <li key={pkg.id}>
            <PackageCard
              package={pkg}
              selected={selectedPackageId === pkg.id}
              onSelect={onSelectPackage}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
