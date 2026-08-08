import { DollarSign, Users, Calendar, Wifi } from 'lucide-react';
import { StatCard } from '@/components/ui/Card';
import { formatCurrency } from '@/utils';

export type CurrentBilling = {
  status: string;
  period: { month: string; start: string; end: string };
  activeClients: number;
  pricePerClient: number;
  pppoeAmount?: number;
  hotspotCollections?: number;
  hotspotCollectedCount?: number;
  hotspotCommissionPercent?: number;
  hotspotFee?: number;
  totalAmount: number;
  finalizedAt?: string;
};

const CurrentBillingCard = ({
  billing,
  loading,
}: {
  billing?: CurrentBilling;
  loading?: boolean;
}) => {
  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6 animate-pulse">
        <div className="h-5 bg-gray-200 dark:bg-slate-600 rounded w-48 mb-4" />
        <div className="h-10 bg-gray-100 dark:bg-slate-700 rounded-lg mb-4" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-100 dark:bg-slate-700 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (!billing) return null;

  const pppoeAmount =
    billing.pppoeAmount ?? billing.activeClients * billing.pricePerClient;
  const hotspotFee = billing.hotspotFee ?? 0;
  const hotspotCollections = billing.hotspotCollections ?? 0;
  const hotspotPct = billing.hotspotCommissionPercent ?? 5;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200">
          Current Billing Period
        </h2>
        <p className="text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
          {formatCurrency(billing.totalAmount)}
          <span className="ml-2 text-xs font-medium text-gray-500 dark:text-slate-400">
            platform fee
          </span>
        </p>
      </div>

      <div className="flex items-center gap-3 mb-5 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800/50">
        <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-800/60 flex items-center justify-center shrink-0">
          <Calendar size={15} className="text-green-600 dark:text-green-400" />
        </div>
        <p className="text-sm font-semibold text-green-800 dark:text-green-300">
          {billing.period.month}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
            PPPoE
          </p>
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              label="Active clients"
              value={billing.activeClients}
              color="blue"
              icon={<Users className="w-4 h-4" />}
            />
            <StatCard
              label="Per client"
              value={formatCurrency(billing.pricePerClient)}
              color="gray"
              icon={<DollarSign className="w-4 h-4" />}
            />
          </div>
          <p className="text-sm text-gray-700 dark:text-slate-300">
            Subtotal{' '}
            <span className="font-semibold tabular-nums">
              {formatCurrency(pppoeAmount)}
            </span>
            <span className="text-xs opacity-60 ml-1">
              ({billing.activeClients} × {formatCurrency(billing.pricePerClient)})
            </span>
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
            Hotspot
          </p>
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              label="Collected"
              value={formatCurrency(hotspotCollections)}
              color="amber"
              icon={<Wifi className="w-4 h-4" />}
            />
            <StatCard
              label="Commission"
              value={`${hotspotPct}%`}
              color="gray"
              icon={<DollarSign className="w-4 h-4" />}
            />
          </div>
          <p className="text-sm text-gray-700 dark:text-slate-300">
            Fee{' '}
            <span className="font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
              {formatCurrency(hotspotFee)}
            </span>
            <span className="text-xs opacity-60 ml-1">
              ({formatCurrency(hotspotCollections)} × {hotspotPct}%)
            </span>
          </p>
        </div>
      </div>

      <p className="text-xs text-gray-500 dark:text-slate-400">
        Total = PPPoE headcount fee + hotspot commission on Paid / Active / Expired STK
        collections this month.
      </p>
    </div>
  );
};

export default CurrentBillingCard;
