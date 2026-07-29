import { Modal, ModalHeader, ModalBody } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/utils';
import { displayKenyanMsisdn } from '@/utils/phoneKe';
import type { HotspotAdminPurchase } from '@/services/admin/hotspot.service';
import { HOTSPOT_PURCHASE_STATUS_MAP } from './hotspotPurchaseStatus';

interface HotspotPurchaseDetailModalProps {
  purchase: HotspotAdminPurchase | null;
  onClose: () => void;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-gray-600 dark:text-slate-400 mb-1">{label}</dt>
      <dd className="text-sm text-gray-900 dark:text-slate-100 break-all">{children}</dd>
    </div>
  );
}

function dash(value: string | number | null | undefined): string {
  if (value == null || value === '') return '—';
  return String(value);
}

export default function HotspotPurchaseDetailModal({
  purchase,
  onClose,
}: HotspotPurchaseDetailModalProps): React.JSX.Element {
  const mpesaCode = purchase?.mpesaCode ?? null;

  return (
    <Modal isOpen={purchase !== null} onClose={onClose} size="lg">
      <ModalHeader>
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100">
            Purchase details
          </h2>
          {purchase ? (
            <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">
              ID {purchase.id}
            </p>
          ) : null}
        </div>
      </ModalHeader>

      {purchase ? (
        <ModalBody>
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge
                status={String(purchase.status).toUpperCase()}
                customMapping={HOTSPOT_PURCHASE_STATUS_MAP}
              />
              <span className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                {formatCurrency(purchase.amount, 'KES')}
              </span>
              {purchase.package?.name ? (
                <span className="text-sm text-gray-600 dark:text-slate-400">
                  {purchase.package.name}
                </span>
              ) : null}
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-3 text-sm">
                Customer
              </h3>
              <dl className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Phone">
                  <span className="font-mono">{displayKenyanMsisdn(purchase.phoneNumber)}</span>
                  <span className="block text-xs opacity-60 font-mono mt-0.5">
                    {purchase.phoneNumber}
                  </span>
                </Field>
                <Field label="MAC">
                  <span className="font-mono">{purchase.macAddress}</span>
                </Field>
                <Field label="Package ID">{dash(purchase.packageId)}</Field>
                <Field label="Amount">{formatCurrency(purchase.amount, 'KES')}</Field>
              </dl>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-3 text-sm">
                M-Pesa / STK
              </h3>
              <dl className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Checkout request ID">
                  <span className="font-mono text-xs">{dash(purchase.checkoutRequestId)}</span>
                </Field>
                <Field label="Merchant request ID">
                  <span className="font-mono text-xs">{dash(purchase.merchantRequestId)}</span>
                </Field>
                <Field label="M-Pesa receipt">
                  <span className="font-mono">{dash(mpesaCode)}</span>
                </Field>
                <Field label="Result code">{dash(purchase.resultCode)}</Field>
              </dl>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-3 text-sm">
                Timeline
              </h3>
              <dl className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Created">
                  {formatDate(purchase.createdAt, 'timestamp')}
                </Field>
                <Field label="Updated">
                  {formatDate(purchase.updatedAt, 'timestamp')}
                </Field>
                <Field label="Activated">
                  {purchase.activatedAt
                    ? formatDate(purchase.activatedAt, 'timestamp')
                    : '—'}
                </Field>
                <Field label="Expires">
                  {purchase.expiresAt
                    ? formatDate(purchase.expiresAt, 'timestamp')
                    : '—'}
                </Field>
              </dl>
            </div>
          </div>
        </ModalBody>
      ) : null}
    </Modal>
  );
}
