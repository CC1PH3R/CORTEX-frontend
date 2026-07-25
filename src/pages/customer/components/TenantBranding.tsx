import type { HotspotTenantBranding } from '../../../services/hotspotCustomer.service';

interface TenantBrandingProps {
  branding: HotspotTenantBranding | null;
  subdomain: string;
  loading?: boolean;
}

/**
 * First-viewport brand signal — logo when set, otherwise color mark + displayName.
 */
export default function TenantBranding({
  branding,
  subdomain,
  loading = false,
}: TenantBrandingProps): React.JSX.Element {
  const showBranding = branding?.portalShowBranding !== false;
  const title = loading
    ? 'Loading…'
    : branding?.displayName || subdomain;

  return (
    <header className="w-full">
      <div className="mx-auto max-w-lg px-5 sm:px-6 pt-[max(1.25rem,env(safe-area-inset-top))] pb-5 flex flex-col items-center text-center gap-3">
        {showBranding && branding?.portalLogoUrl ? (
          <img
            src={branding.portalLogoUrl}
            alt=""
            className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl object-contain bg-white/90 shadow-sm"
          />
        ) : (
          <span
            className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl shrink-0 shadow-sm"
            style={{ backgroundColor: 'var(--portal-primary)' }}
            aria-hidden
          />
        )}
        <div className="min-w-0 w-full">
          <p className="text-[0.7rem] uppercase tracking-[0.14em] opacity-55">
            Wi‑Fi access
          </p>
          <h1 className="mt-1 text-2xl sm:text-[1.75rem] font-semibold leading-tight break-words">
            {title}
          </h1>
        </div>
      </div>
    </header>
  );
}
