import { useEffect, useRef, useState } from 'react';
import {
  fetchHotspotPurchaseStatus,
  type HotspotPollStatus,
  type HotspotPurchaseResult,
  type HotspotPurchaseStatus,
} from '../../../services/hotspotCustomer.service';
import { displayKenyanMsisdn } from '../../../utils/phoneKe';

const POLL_INTERVAL_MS = 2000;
const POLL_MAX_MS = 120_000;

type UiPhase = HotspotPollStatus | 'TIMEOUT';

interface STKPushWaitingProps {
  purchase: HotspotPurchaseResult;
  /** Stop poll and return to package select. */
  onRetry: () => void;
  /**
   * Fired once when poll reports SUCCESS (M5 auto-login handoff).
   * Polling stops before this runs.
   */
  onSuccess?: (status: HotspotPurchaseStatus) => void;
}

/**
 * Post-purchase waiting + DB status poll.
 * PENDING → CONNECTING → SUCCESS | FAILED | TIMEOUT.
 * Never calls Daraja from the browser.
 */
export default function STKPushWaiting({
  purchase,
  onRetry,
  onSuccess,
}: STKPushWaitingProps): React.JSX.Element {
  const [phase, setPhase] = useState<UiPhase>(purchase.status || 'PENDING');
  const [latest, setLatest] = useState<HotspotPurchaseStatus | null>(null);
  const onSuccessRef = useRef(onSuccess);
  const successNotified = useRef(false);

  onSuccessRef.current = onSuccess;

  const phoneLabel = displayKenyanMsisdn(
    latest?.phoneNumber || purchase.phoneNumber
  );

  useEffect(() => {
    let cancelled = false;
    const startedAt = Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    successNotified.current = false;

    const schedule = (fn: () => void) => {
      timer = setTimeout(fn, POLL_INTERVAL_MS);
    };

    const finish = (next: UiPhase, status?: HotspotPurchaseStatus) => {
      if (cancelled) return;
      setPhase(next);
      if (status) setLatest(status);
      if (next === 'SUCCESS' && status && !successNotified.current) {
        successNotified.current = true;
        onSuccessRef.current?.(status);
      }
    };

    const tick = async () => {
      if (cancelled) return;

      if (Date.now() - startedAt >= POLL_MAX_MS) {
        finish('TIMEOUT');
        return;
      }

      try {
        const status = await fetchHotspotPurchaseStatus(
          { purchaseId: purchase.purchaseId },
          controller.signal
        );
        if (cancelled) return;

        setLatest(status);

        if (status.status === 'SUCCESS' || status.status === 'FAILED') {
          finish(status.status, status);
          return;
        }

        setPhase(status.status);

        if (Date.now() - startedAt >= POLL_MAX_MS) {
          finish('TIMEOUT', status);
          return;
        }

        schedule(() => {
          void tick();
        });
      } catch (err) {
        if (cancelled || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        // Transient network/API errors: keep polling until cap
        if (Date.now() - startedAt >= POLL_MAX_MS) {
          finish('TIMEOUT');
          return;
        }
        schedule(() => {
          void tick();
        });
      }
    };

    void tick();

    return () => {
      cancelled = true;
      controller.abort();
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [purchase.purchaseId]);

  const isTerminal = phase === 'SUCCESS' || phase === 'FAILED' || phase === 'TIMEOUT';
  const isWaiting = phase === 'PENDING' || phase === 'CONNECTING';

  return (
    <section
      aria-label="Payment status"
      aria-live="polite"
      className="rounded-xl border border-black/10 dark:border-white/15 px-5 py-8 text-center space-y-4"
    >
      {isWaiting && (
        <div
          className="mx-auto h-10 w-10 rounded-full border-2 border-[var(--portal-primary)] border-t-transparent animate-spin"
          aria-hidden
        />
      )}

      {phase === 'PENDING' && (
        <div>
          <h2 className="text-lg font-semibold">Check your phone</h2>
          <p className="mt-2 text-sm opacity-75 leading-relaxed">
            We sent an M-Pesa prompt to{' '}
            <span className="font-medium tabular-nums">{phoneLabel}</span>.
            Enter your PIN to confirm payment.
          </p>
          {purchase.customerMessage ? (
            <p className="mt-2 text-xs opacity-60">{purchase.customerMessage}</p>
          ) : null}
        </div>
      )}

      {phase === 'CONNECTING' && (
        <div>
          <h2 className="text-lg font-semibold">Payment received</h2>
          <p className="mt-2 text-sm opacity-75 leading-relaxed">
            Authorizing this device on the network…
            {latest?.packageName ? (
              <>
                {' '}
                (<span className="font-medium">{latest.packageName}</span>)
              </>
            ) : null}
          </p>
        </div>
      )}

      {phase === 'SUCCESS' && (
        <div>
          <h2 className="text-lg font-semibold text-emerald-700 dark:text-emerald-400">
            You’re ready
          </h2>
          <p className="mt-2 text-sm opacity-75 leading-relaxed">
            Payment confirmed
            {latest?.duration ? <> for {latest.duration}</> : null}. Connecting
            your device next…
          </p>
        </div>
      )}

      {(phase === 'FAILED' || phase === 'TIMEOUT') && (
        <div role="alert">
          <h2 className="text-lg font-semibold text-red-700 dark:text-red-400">
            {phase === 'TIMEOUT' ? 'Payment timed out' : 'Payment didn’t complete'}
          </h2>
          <p className="mt-2 text-sm opacity-75 leading-relaxed">
            {phase === 'TIMEOUT'
              ? 'We didn’t see a confirmed payment in time. If you were charged, wait a minute and try again — or pick a package once more.'
              : 'The M-Pesa prompt was cancelled or failed. You can try again with the same or another package.'}
          </p>
        </div>
      )}

      <dl className="text-xs font-mono opacity-45 space-y-1">
        <div className="flex justify-center gap-2">
          <dt>status</dt>
          <dd>{phase}</dd>
        </div>
        <div className="flex justify-center gap-2">
          <dt>purchase</dt>
          <dd>{purchase.purchaseId}</dd>
        </div>
        {purchase.checkoutRequestId ? (
          <div className="flex justify-center gap-2 min-w-0">
            <dt>checkout</dt>
            <dd className="truncate max-w-[14rem]" title={purchase.checkoutRequestId}>
              {purchase.checkoutRequestId}
            </dd>
          </div>
        ) : null}
      </dl>

      {!isTerminal && (
        <button
          type="button"
          onClick={onRetry}
          className="text-sm font-medium underline underline-offset-2 opacity-70 hover:opacity-100"
        >
          Cancel
        </button>
      )}

      {(phase === 'FAILED' || phase === 'TIMEOUT') && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex rounded-lg px-4 py-2.5 text-sm font-semibold text-white"
          style={{ backgroundColor: 'var(--portal-primary)' }}
        >
          Try again
        </button>
      )}
    </section>
  );
}
