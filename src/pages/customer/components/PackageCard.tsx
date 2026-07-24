import type { HotspotPackage } from '../../../services/hotspotCustomer.service';

interface PackageCardProps {
  package: HotspotPackage;
  selected?: boolean;
  onSelect?: (pkg: HotspotPackage) => void;
}

function formatPrice(price: number, currency: string): string {
  const code = (currency || 'KES').toUpperCase();
  try {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: price % 1 === 0 ? 0 : 2,
    }).format(price);
  } catch {
    return `${code} ${price}`;
  }
}

export default function PackageCard({
  package: pkg,
  selected = false,
  onSelect,
}: PackageCardProps): React.JSX.Element {
  const interactive = typeof onSelect === 'function';

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-base sm:text-lg leading-snug break-words">
            {pkg.name}
          </h3>
          {pkg.description ? (
            <p className="mt-1 text-xs opacity-70 line-clamp-2">{pkg.description}</p>
          ) : null}
        </div>
        <p
          className="shrink-0 text-lg font-bold tabular-nums"
          style={{ color: 'var(--portal-primary)' }}
        >
          {formatPrice(pkg.price, pkg.currency)}
        </p>
      </div>

      <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs opacity-75">
        <div className="flex gap-1">
          <dt className="sr-only">Duration</dt>
          <dd>{pkg.durationLabel}</dd>
        </div>
        <div className="flex gap-1">
          <dt className="sr-only">Speed</dt>
          <dd>{pkg.speed}</dd>
        </div>
      </dl>
    </>
  );

  const className = [
    'w-full text-left rounded-2xl border px-4 py-5 sm:px-5 min-h-[5.5rem] transition-colors touch-manipulation',
    'bg-[var(--bg-page)]',
    selected
      ? 'border-[var(--portal-primary)] ring-2 ring-[var(--portal-primary)]/25'
      : 'border-black/10 dark:border-white/15',
    interactive
      ? 'hover:border-[var(--portal-primary)]/60 active:bg-black/[0.02] dark:active:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--portal-primary)]/40 cursor-pointer'
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (interactive) {
    return (
      <button
        type="button"
        className={className}
        aria-pressed={selected}
        onClick={() => onSelect!(pkg)}
      >
        {content}
      </button>
    );
  }

  return <article className={className}>{content}</article>;
}
