import { useEffect, useState } from 'react';

interface Phase1PingData {
  tenantId: number;
  subdomain: string;
  name: string;
  displayName: string | null;
}

type PingState =
  | { status: 'loading' }
  | { status: 'ok'; data: Phase1PingData }
  | { status: 'error'; message: string };

/** Always absolute so browsers send Origin (required for public tenant resolve). */
function apiBaseUrl(): string {
  const base = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:5000/v1';
  return base.replace(/\/$/, '');
}

interface HotspotPhase1ShellProps {
  subdomain: string;
}

/**
 * Phase 1 customer smoke shell — subdomain detection + API ping only.
 * No purchase UI / STK.
 */
export default function HotspotPhase1Shell({
  subdomain,
}: HotspotPhase1ShellProps): React.JSX.Element {
  const [ping, setPing] = useState<PingState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch(`${apiBaseUrl()}/customer/hotspot/_phase1/ping`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          credentials: 'omit',
          signal: controller.signal,
        });
        const body = (await res.json().catch(() => null)) as {
          success?: boolean;
          data?: Phase1PingData;
          error?: string;
        } | null;

        if (cancelled) return;

        if (!res.ok || !body?.success || !body.data) {
          setPing({
            status: 'error',
            message: body?.error || `Ping failed (${res.status})`,
          });
          return;
        }

        if (body.data.subdomain !== subdomain) {
          setPing({
            status: 'error',
            message: `Tenant mismatch (API returned ${body.data.subdomain})`,
          });
          return;
        }

        setPing({ status: 'ok', data: body.data });
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        setPing({
          status: 'error',
          message: err instanceof Error ? err.message : 'Network error',
        });
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [subdomain]);

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-6 py-12 bg-[var(--bg-page)] text-[var(--text-primary)]">
      <p className="text-sm tracking-wide uppercase opacity-60 mb-2">Cortex Hotspot</p>
      <h1 className="text-2xl font-semibold mb-1">{subdomain}</h1>
      <p className="text-sm opacity-70 mb-8">Phase 1 host smoke — no purchase UI yet</p>

      <div className="w-full max-w-md text-sm font-mono space-y-2">
        <div className="flex justify-between gap-4">
          <span className="opacity-60">host</span>
          <span className="text-right break-all">{window.location.host}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="opacity-60">subdomain</span>
          <span>{subdomain}</span>
        </div>
        <div className="flex justify-between gap-4 items-start">
          <span className="opacity-60">ping</span>
          {ping.status === 'loading' && <span>…</span>}
          {ping.status === 'ok' && (
            <span className="text-right">
              ok · tenant {ping.data.tenantId}
              <br />
              {ping.data.displayName || ping.data.name}
            </span>
          )}
          {ping.status === 'error' && (
            <span className="text-right text-red-600">
              {ping.message}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
