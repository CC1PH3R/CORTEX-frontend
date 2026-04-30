import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import billingService from '../services/admin/billing.service';
import type { UnpaidBillingSummary } from '../types/api';

const UnpaidBillingBanner = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState<UnpaidBillingSummary | null>(null);

  useEffect(() => {
    billingService.getUnpaidSummary()
      .then((res: { success: boolean; data: UnpaidBillingSummary }) => {
        if (res.success && res.data.unpaidCount > 0) {
          setSummary(res.data);
        }
      })
      .catch(() => {
        // Silently ignore — banner is non-critical
      });
  }, []);

  if (!summary) return null;

  const { unpaidCount, unpaidTotal } = summary;

  return (
    <div className="mb-4 rounded-lg border border-amber-400 bg-amber-50 dark:border-amber-500/60 dark:bg-amber-900/20 px-4 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
            {unpaidCount === 1
              ? 'You have 1 unpaid invoice'
              : `You have ${unpaidCount} unpaid invoices`}{' '}
            totalling{' '}
            <span className="font-bold">KES {unpaidTotal.toLocaleString()}</span>
          </p>
          <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
            Please contact your platform provider to settle outstanding invoices.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/account')}
          className="flex-shrink-0 rounded-md bg-amber-100 dark:bg-amber-800/40 px-3 py-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-800/60 transition-colors"
        >
          View Account →
        </button>
      </div>
    </div>
  );
};

export default UnpaidBillingBanner;
