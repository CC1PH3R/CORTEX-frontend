import { useEffect, useMemo, useState } from 'react';
import {
  fetchHotspotTenant,
  HotspotCustomerApiError,
  type HotspotPackage,
  type HotspotPurchaseResult,
  type HotspotPurchaseStatus,
  type HotspotTenantBranding,
} from '../../services/hotspotCustomer.service';
import {
  DEFAULT_PORTAL_PRIMARY,
  sanitizePortalPrimaryColor,
} from '../../utils/portalBrand';
import { parseCaptivePortalParams } from '../../utils/captivePortalParams';
import CaptiveSessionRequired from './components/CaptiveSessionRequired';
import ConnectingScreen from './components/ConnectingScreen';
import PackageGrid from './components/PackageGrid';
import PurchaseModal from './components/PurchaseModal';
import STKPushWaiting from './components/STKPushWaiting';

type TenantState =
  | { status: 'loading' }
  | { status: 'ok'; data: HotspotTenantBranding }
  | { status: 'error'; message: string };

type FlowStep = 'select' | 'waiting' | 'connecting';

interface HotspotPortalProps {
  subdomain: string;
}

/**
 * Phase 3 customer portal shell.
 * M0–M4: branding, captive gate, packages, purchase, STK poll.
 * M5: MAC auto-login via captive link-login-only.
 */
export default function HotspotPortal({
  subdomain,
}: HotspotPortalProps): React.JSX.Element {
  const [tenant, setTenant] = useState<TenantState>({ status: 'loading' });
  const [step, setStep] = useState<FlowStep>('select');
  const [selectedPackage, setSelectedPackage] = useState<HotspotPackage | null>(null);
  const [purchase, setPurchase] = useState<HotspotPurchaseResult | null>(null);
  const [paidStatus, setPaidStatus] = useState<HotspotPurchaseStatus | null>(null);

  const captive = useMemo(
    () => parseCaptivePortalParams(window.location.search),
    []
  );

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    (async () => {
      try {
        const data = await fetchHotspotTenant(controller.signal);
        if (cancelled) return;

        if (data.subdomain !== subdomain) {
          setTenant({
            status: 'error',
            message: `Tenant mismatch (API returned ${data.subdomain})`,
          });
          return;
        }

        setTenant({ status: 'ok', data });
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        const message =
          err instanceof HotspotCustomerApiError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Network error';
        setTenant({ status: 'error', message });
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [subdomain]);

  const branding = tenant.status === 'ok' ? tenant.data : null;
  const showBranding = branding?.portalShowBranding !== false;
  const primaryColor = showBranding
    ? sanitizePortalPrimaryColor(branding?.portalPrimaryColor)
    : DEFAULT_PORTAL_PRIMARY;

  const portalStyle = {
    ['--portal-primary' as string]: primaryColor,
  } as React.CSSProperties;

  const handlePurchaseSuccess = (result: HotspotPurchaseResult) => {
    setPurchase(result);
    setSelectedPackage(null);
    setPaidStatus(null);
    setStep('waiting');
  };

  const handleWaitingRetry = () => {
    setPurchase(null);
    setPaidStatus(null);
    setStep('select');
  };

  const handlePollSuccess = (status: HotspotPurchaseStatus) => {
    setPaidStatus(status);
    setStep('connecting');
  };

  return (
    <div
      className="min-h-dvh flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]"
      style={portalStyle}
    >
      <header className="w-full border-b border-black/5 dark:border-white/10">
        <div className="mx-auto max-w-lg px-6 py-5 flex items-center gap-3">
          {showBranding && branding?.portalLogoUrl ? (
            <img
              src={branding.portalLogoUrl}
              alt=""
              className="h-9 w-9 rounded-md object-contain bg-white/80"
            />
          ) : (
            <span
              className="h-9 w-9 rounded-md shrink-0"
              style={{ backgroundColor: 'var(--portal-primary)' }}
              aria-hidden
            />
          )}
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wide opacity-60">Wi‑Fi access</p>
            <h1 className="text-lg font-semibold truncate leading-tight">
              {tenant.status === 'ok'
                ? branding!.displayName
                : tenant.status === 'loading'
                  ? 'Loading…'
                  : subdomain}
            </h1>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-lg px-6 py-8 flex flex-col gap-6">
        {tenant.status === 'loading' && (
          <p className="text-sm opacity-70">Loading portal…</p>
        )}

        {tenant.status === 'error' && (
          <div
            className="rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm"
            role="alert"
          >
            <p className="font-medium text-red-700 dark:text-red-400">
              Portal unavailable
            </p>
            <p className="mt-1 opacity-80">{tenant.message}</p>
          </div>
        )}

        {tenant.status === 'ok' && (
          <>
            {step === 'select' && (
              <>
                {branding!.hotspotDescription ? (
                  <p className="text-sm opacity-80 leading-relaxed">
                    {branding!.hotspotDescription}
                  </p>
                ) : (
                  <p className="text-sm opacity-70">
                    Choose a package to get online after connecting to this Wi‑Fi.
                  </p>
                )}

                {!captive.canPurchase && <CaptiveSessionRequired />}

                {captive.canPurchase && (
                  <>
                    <p
                      className="text-xs font-mono opacity-50 truncate"
                      title={captive.mac ?? undefined}
                    >
                      Device {captive.mac}
                    </p>
                    <PackageGrid
                      selectedPackageId={selectedPackage?.id ?? null}
                      onSelectPackage={setSelectedPackage}
                    />
                  </>
                )}
              </>
            )}

            {step === 'waiting' && purchase && (
              <STKPushWaiting
                purchase={purchase}
                onRetry={handleWaitingRetry}
                onSuccess={handlePollSuccess}
              />
            )}

            {step === 'connecting' && paidStatus && (
              <ConnectingScreen
                status={paidStatus}
                linkLoginOnly={captive.linkLoginOnly}
                mac={captive.mac}
                linkOrig={captive.linkOrig}
              />
            )}
          </>
        )}
      </main>

      <footer className="mx-auto w-full max-w-lg px-6 pb-8 text-center text-xs opacity-40">
        Powered by Cortex
      </footer>

      <PurchaseModal
        isOpen={Boolean(selectedPackage) && captive.canPurchase}
        pkg={selectedPackage}
        macAddress={captive.mac}
        onClose={() => setSelectedPackage(null)}
        onSuccess={handlePurchaseSuccess}
      />
    </div>
  );
}
