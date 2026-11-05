import { useState } from 'react';
import { Copy, Gift, MessageCircle } from 'lucide-react';
import { formatCurrency } from '@/utils';
import type { AccountReferral } from '@/hooks/queries/useAccount';

const STATUS_LABEL: Record<AccountReferral['referrals'][number]['status'], string> = {
  PROVISIONED: 'Waiting on you',
  QUALIFIED: 'Credit waiting',
  CREDITED: 'Credited',
  REJECTED: 'Not a fit',
};

function shareText(link: string) {
  return `We use Cortex AutoBill for M-Pesa and MikroTik billing. If you're looking at it, start here: ${link}`;
}

const ReferralCard = ({
  referral,
  loading,
}: {
  referral?: AccountReferral;
  loading?: boolean;
}) => {
  const [copied, setCopied] = useState(false);

  const amount = referral?.creditAmount ?? 2000;
  const offer = `${formatCurrency(amount, 'KSH', 0)} off your next invoice for each ISP you send that goes live.`;
  const link = referral?.link ?? '';
  const whatsapp = link
    ? `https://wa.me/?text=${encodeURIComponent(shareText(link))}`
    : '';

  const copyLink = async () => {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-600 dark:text-green-400">
          <Gift size={18} />
        </div>
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-slate-100">Refer an ISP</h2>
          <p className="text-sm text-gray-600 dark:text-slate-300 mt-1">{offer}</p>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500 dark:text-slate-400">Loading your link…</p>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-2 mb-2">
            <input
              readOnly
              value={link}
              className="flex-1 rounded-lg border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-900 px-3 py-2 text-sm text-gray-800 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2"
            >
              <Copy size={16} />
              {copied ? 'Copied' : 'Copy'}
            </button>
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 dark:border-slate-600 text-sm font-medium px-4 py-2 text-gray-800 dark:text-slate-100"
            >
              <MessageCircle size={16} />
              WhatsApp
            </a>
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-400 mb-5">
            Code <span className="font-medium text-gray-700 dark:text-slate-200">{referral?.code}</span>
            {' '}— tell us this if they contact us without the link.
          </p>

          <p className="text-sm text-gray-700 dark:text-slate-200 mb-4">
            Credit waiting:{' '}
            <span className="font-semibold">
              {formatCurrency(referral?.creditWaiting ?? 0, 'KSH', 0)}
            </span>
          </p>

          {(referral?.referrals.length ?? 0) > 0 && (
            <ul className="divide-y divide-gray-100 dark:divide-slate-700">
              {referral!.referrals.map((row) => (
                <li key={row.id} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-gray-800 dark:text-slate-100">{row.ispName}</span>
                  <span className="text-xs text-gray-500 dark:text-slate-400">
                    {STATUS_LABEL[row.status]}
                    {' · '}
                    {new Date(row.createdAt).toLocaleDateString('en-KE', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
};

export default ReferralCard;
