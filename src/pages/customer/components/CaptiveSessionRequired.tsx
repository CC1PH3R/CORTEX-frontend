/**
 * Shown when the portal is opened outside a MikroTik captive redirect
 * (missing MAC and/or link-login-only). Purchase is locked — v1 has no
 * "buy for another device" / voucher fallback.
 */
export default function CaptiveSessionRequired(): React.JSX.Element {
  return (
    <div
      className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-4 text-sm"
      role="status"
    >
      <p className="font-semibold text-amber-900 dark:text-amber-200">
        Captive session required
      </p>
      <p className="mt-1.5 leading-relaxed opacity-90 text-[var(--text-primary)]">
        This network requires a captive session to access the internet. Please
        connect to this network’s Wi‑Fi first.
      </p>
    </div>
  );
}
