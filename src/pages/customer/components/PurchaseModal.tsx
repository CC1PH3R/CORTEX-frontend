import { useEffect, useId, useRef, useState } from 'react';
import Modal from '../../../components/ui/Modal/Modal';
import {
  createHotspotPurchase,
  mapHotspotPurchaseError,
  type HotspotPackage,
  type HotspotPurchaseResult,
} from '../../../services/hotspotCustomer.service';
import { formatKenyanMsisdn, isValidKenyanMsisdn } from '../../../utils/phoneKe';

interface PurchaseModalProps {
  isOpen: boolean;
  pkg: HotspotPackage | null;
  macAddress: string | null;
  onClose: () => void;
  onSuccess: (result: HotspotPurchaseResult) => void;
}

const LOCAL_MSISDN_MAX = 10;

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

/**
 * Collect M-Pesa phone and POST purchase with captive MAC.
 * Missing MAC cannot submit (defense in depth — portal also gates canPurchase).
 */
export default function PurchaseModal({
  isOpen,
  pkg,
  macAddress,
  onClose,
  onSuccess,
}: PurchaseModalProps): React.JSX.Element {
  const phoneId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPhone('');
    setError(null);
    setSubmitting(false);
    submittingRef.current = false;
    const t = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => window.clearTimeout(t);
  }, [isOpen, pkg?.id]);

  const canSubmit =
    Boolean(pkg && macAddress && isValidKenyanMsisdn(phone) && !submitting);

  const handlePhoneChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, LOCAL_MSISDN_MAX);
    setPhone(digits);
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (submittingRef.current) return;

    if (!pkg) {
      setError('No package selected.');
      return;
    }
    if (!macAddress) {
      setError('Connect via this network’s Wi‑Fi first — device ID is missing.');
      return;
    }

    const normalized = formatKenyanMsisdn(phone);
    if (!normalized) {
      setError('Enter a valid 10-digit M-Pesa number (e.g. 07xxxxxxxx).');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const result = await createHotspotPurchase({
        packageId: pkg.id,
        phoneNumber: normalized,
        macAddress,
      });
      onSuccess(result);
    } catch (err) {
      setError(mapHotspotPurchaseError(err));
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen && pkg !== null}
      onClose={submitting ? () => undefined : onClose}
      size="sm"
      closeOnBackdrop={!submitting}
      closeOnEscape={!submitting}
      showCloseButton={!submitting}
    >
      {pkg ? (
        <form onSubmit={handleSubmit} className="p-6 pt-10 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Pay with M-Pesa
            </h2>
            <p className="mt-1 text-sm opacity-70">
              {pkg.name} · {pkg.durationLabel} · {formatPrice(pkg.price, pkg.currency)}
            </p>
          </div>

          {!macAddress && (
            <p className="text-sm text-red-700 dark:text-red-400" role="alert">
              Device ID missing. Open this page from the Wi‑Fi captive portal.
            </p>
          )}

          <div>
            <label htmlFor={phoneId} className="block text-sm font-medium mb-1.5">
              M-Pesa phone number
            </label>
            <input
              ref={inputRef}
              id={phoneId}
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="07xxxxxxxx"
              maxLength={LOCAL_MSISDN_MAX}
              value={phone}
              disabled={submitting || !macAddress}
              onChange={(e) => handlePhoneChange(e.target.value)}
              className="w-full rounded-xl border border-black/15 dark:border-white/20 bg-black/[0.04] dark:bg-white/[0.06] px-3 py-3.5 text-base tabular-nums outline-none placeholder:text-black/30 dark:placeholder:text-white/30 focus:ring-2 focus:ring-[var(--portal-primary)]/40 focus:border-[var(--portal-primary)] disabled:opacity-50 touch-manipulation"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${phoneId}-error` : `${phoneId}-hint`}
            />
            <p id={`${phoneId}-hint`} className="mt-1.5 text-xs opacity-55">
              10 digits · 07xxxxxxxx or 01xxxxxxxx. You’ll get an STK prompt — enter
              your M-Pesa PIN to pay.
            </p>
          </div>

          {error && (
            <p
              id={`${phoneId}-error`}
              className="text-sm text-red-700 dark:text-red-400"
              role="alert"
            >
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 min-h-12 rounded-xl border border-black/15 dark:border-white/20 px-4 py-3 text-sm font-medium disabled:opacity-50 touch-manipulation"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex-1 min-h-12 rounded-xl px-4 py-3 text-sm font-semibold text-white disabled:opacity-50 touch-manipulation"
              style={{ backgroundColor: 'var(--portal-primary)' }}
            >
              {submitting ? 'Sending…' : `Pay ${formatPrice(pkg.price, pkg.currency)}`}
            </button>
          </div>
        </form>
      ) : null}
    </Modal>
  );
}
