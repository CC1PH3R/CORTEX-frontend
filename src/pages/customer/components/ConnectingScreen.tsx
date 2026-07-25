import { useEffect, useMemo, useRef } from 'react';
import type { HotspotPurchaseStatus } from '../../../services/hotspotCustomer.service';
import { normalizeMacAddress } from '../../../utils/captivePortalParams';
import {
  autoLoginToMikrotik,
  isHttpsToHttpLogin,
} from '../../../utils/mikrotikAutoLogin';

interface ConnectingScreenProps {
  status: HotspotPurchaseStatus;
  /** Browser-held captive login URL only. */
  linkLoginOnly: string | null;
  /** Browser-held captive MAC (fallback if status omits mac). */
  mac: string | null;
  /** Browser-held link-orig. */
  linkOrig: string | null;
}

/**
 * After SUCCESS: auto-POST to MikroTik link-login-only with username=MAC.
 * Shows Tap-to-connect when auto-submit is blocked (mixed content / mini-browser).
 */
export default function ConnectingScreen({
  status,
  linkLoginOnly,
  mac,
  linkOrig,
}: ConnectingScreenProps): React.JSX.Element {
  const attempted = useRef(false);
  const deviceMac = useMemo(
    () =>
      normalizeMacAddress(status.mac || status.macAddress || mac) || null,
    [status.mac, status.macAddress, mac]
  );
  const canSubmit = Boolean(linkLoginOnly && deviceMac);
  const mixedContent = isHttpsToHttpLogin(linkLoginOnly);

  const submitLogin = () => {
    if (!linkLoginOnly || !deviceMac) return false;
    return autoLoginToMikrotik({
      linkLoginOnly,
      mac: deviceMac,
      dst: linkOrig,
    });
  };

  useEffect(() => {
    if (attempted.current || !canSubmit) return;
    attempted.current = true;
    // Brief beat so the “connecting” copy paints before navigation.
    const t = window.setTimeout(() => {
      submitLogin();
    }, 400);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-shot on mount
  }, [canSubmit]);

  if (!canSubmit) {
    return (
      <section
        aria-label="Connect"
        className="rounded-xl border border-red-500/30 bg-red-500/5 px-5 py-8 text-center space-y-3"
        role="alert"
      >
        <h2 className="text-lg font-semibold text-red-700 dark:text-red-400">
          Can’t finish connecting
        </h2>
        <p className="text-sm opacity-80 leading-relaxed">
          Payment succeeded, but this page is missing the Wi‑Fi login link from the
          captive portal. Stay on this network and open the portal from Wi‑Fi again —
          your device may still come online automatically on the next request.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Connecting to Wi‑Fi"
      className="rounded-xl border border-black/10 dark:border-white/15 px-5 py-8 text-center space-y-5"
    >
      <div
        className="mx-auto h-10 w-10 rounded-full border-2 border-[var(--portal-primary)] border-t-transparent animate-spin"
        aria-hidden
      />

      <div>
        <h2 className="text-lg font-semibold">Getting you online</h2>
        <p className="mt-2 text-sm opacity-75 leading-relaxed">
          Payment confirmed
          {status.duration ? <> for {status.duration}</> : null}
          {status.packageName ? (
            <>
              {' '}
              (<span className="font-medium">{status.packageName}</span>)
            </>
          ) : null}
          . Connecting this device…
        </p>
      </div>

      <button
        type="button"
        onClick={() => {
          submitLogin();
        }}
        className="w-full rounded-lg px-4 py-3 text-sm font-semibold text-white"
        style={{ backgroundColor: 'var(--portal-primary)' }}
      >
        Tap to connect
      </button>

      <div className="text-xs opacity-60 leading-relaxed space-y-2 text-left">
        {mixedContent ? (
          <p>
            This site is HTTPS and the router login is HTTP — some browsers block the
            automatic redirect. Use <span className="font-medium">Tap to connect</span>,
            or open any page again on this Wi‑Fi (MAC login may auth on the next try).
          </p>
        ) : (
          <p>
            If nothing happens, tap the button above. Your device may also come online
            automatically the next time it associates with this Wi‑Fi.
          </p>
        )}
        <p className="font-mono opacity-50 truncate" title={deviceMac ?? undefined}>
          Device {deviceMac}
        </p>
      </div>
    </section>
  );
}
