import type { HotspotPurchaseResult } from '../../../services/hotspotCustomer.service';
import { displayKenyanMsisdn } from '../../../utils/phoneKe';

interface STKPushWaitingProps {
  purchase: HotspotPurchaseResult;
  /** Return to package select (M4 will also stop the poller). */
  onCancel: () => void;
}

/**
 * Post-purchase waiting shell.
 * M3: hand off purchaseId / checkoutRequestId + “approve on phone” copy.
 * M4: status poll (PENDING → CONNECTING → SUCCESS | FAILED).
 */
export default function STKPushWaiting({
  purchase,
  onCancel,
}: STKPushWaitingProps): React.JSX.Element {
  const phoneLabel = displayKenyanMsisdn(purchase.phoneNumber);

  return (
    <section
      aria-label="Waiting for payment"
      className="rounded-xl border border-black/10 dark:border-white/15 px-5 py-8 text-center space-y-4"
    >
      <div
        className="mx-auto h-10 w-10 rounded-full border-2 border-[var(--portal-primary)] border-t-transparent animate-spin"
        aria-hidden
      />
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

      <dl className="text-xs font-mono opacity-45 space-y-1">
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

      <p className="text-xs opacity-50">
        Status polling lands in the next milestone — keep this page open.
      </p>

      <button
        type="button"
        onClick={onCancel}
        className="text-sm font-medium underline underline-offset-2 opacity-70 hover:opacity-100"
      >
        Cancel
      </button>
    </section>
  );
}
