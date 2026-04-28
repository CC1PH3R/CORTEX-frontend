import { DollarSign, Users, Calendar } from 'lucide-react';
import { StatCard } from '../../../../components/ui/Card';
import { formatDate } from '../../../../utils/formatters';

const CurrentBillingCard = ({ billing, loading }: { billing?: { status: string; period: { month: string; start: string; end: string }; activeClients: number; pricePerClient: number; totalAmount: number; finalizedAt?: string }; loading?: boolean }) => {
  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6 animate-pulse">
        <div className="h-5 bg-gray-200 dark:bg-slate-600 rounded w-48 mb-4" />
        <div className="h-10 bg-gray-100 dark:bg-slate-700 rounded-lg mb-4" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-100 dark:bg-slate-700 rounded-lg" />)}
        </div>
      </div>
    );
  }

  if (!billing) return null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200 mb-4">Current Billing Period</h2>

      {/* Period row — green-accented to signal active/current context */}
      <div className="flex items-center gap-3 mb-5 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800/50">
        <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-800/60 flex items-center justify-center shrink-0">
          <Calendar size={15} className="text-green-600 dark:text-green-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-green-800 dark:text-green-300">{billing.period.month}</p>
          <p className="text-xs text-green-600 dark:text-green-500">{formatDate(billing.period.start)} – {formatDate(billing.period.end)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          label="Active Clients"
          value={billing.activeClients}
          color="blue"
          icon={<Users className="w-4 h-4" />}
        />
        <StatCard
          label="Per Client"
          value={`KES ${billing.pricePerClient}`}
          color="gray"
          icon={<DollarSign className="w-4 h-4" />}
        />
        <StatCard
          label="Total Amount"
          value={`KES ${billing.totalAmount?.toLocaleString()}`}
          color="green"
          icon={<DollarSign className="w-4 h-4" />}
        />
      </div>
    </div>
  );
};

export default CurrentBillingCard;
