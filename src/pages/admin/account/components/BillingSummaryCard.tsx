import { DollarSign, Users, Calendar } from 'lucide-react';
import { StatCard } from '@/components/ui/Card';
import { formatCurrency } from '@/utils';

const BillingSummaryCard = ({ summary, loading }: { summary?: { totalBilled: number; monthsTracked: number; avgClientsPerMonth: number; trend?: { clientChange: number; amountChange: number } }; loading?: boolean }) => {
  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6 animate-pulse">
        <div className="h-5 bg-gray-200 dark:bg-slate-600 rounded w-36 mb-4" />
        <div className="h-10 bg-gray-100 dark:bg-slate-700 rounded-lg mb-4" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-100 dark:bg-slate-700 rounded-lg" />)}
        </div>
      </div>
    );
  }

  if (!summary) return null;

  const { totalBilled, monthsTracked, avgClientsPerMonth } = summary;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200 mb-4">Billing Summary</h2>

      {/* Period row — mirrors CurrentBillingCard green accent for visual pairing */}
      <div className="flex items-center gap-3 mb-5 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800/50">
        <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-800/60 flex items-center justify-center shrink-0">
          <Calendar size={15} className="text-green-600 dark:text-green-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-green-800 dark:text-green-300">{monthsTracked} billing cycle{monthsTracked !== 1 ? 's' : ''}</p>
          <p className="text-xs text-green-600 dark:text-green-500">All-time tracked</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          label="Total Billed"
          value={formatCurrency(totalBilled)}
          subLabel="All-time"
          color="blue"
          icon={<DollarSign className="w-4 h-4" />}
        />
        <StatCard
          label="Months Tracked"
          value={monthsTracked}
          subLabel="Billing cycles"
          color="gray"
          icon={<Calendar className="w-4 h-4" />}
        />
        <StatCard
          label="Avg. Clients"
          value={avgClientsPerMonth}
          subLabel="Per month"
          color="purple"
          icon={<Users className="w-4 h-4" />}
        />
      </div>
    </div>
  );
};

export default BillingSummaryCard;
