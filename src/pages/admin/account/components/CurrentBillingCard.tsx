import { DollarSign, Users, Calendar, CheckCircle, Clock } from 'lucide-react';
import { StatCard } from '../../../../components/ui/Card';
import { Badge } from '../../../../components/ui/Badge';
import { formatDate } from '../../../../utils/formatters';

const CurrentBillingCard = ({ billing, loading }: { billing?: { status: string; period: { month: string; start: string; end: string }; activeClients: number; pricePerClient: number; totalAmount: number; finalizedAt?: string }; loading?: boolean }) => {
  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6 animate-pulse">
        <div className="h-5 bg-gray-200 dark:bg-slate-600 rounded w-48 mb-6" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <div key={i} className="h-24 bg-gray-100 dark:bg-slate-700 rounded-lg" />)}
        </div>
      </div>
    );
  }

  if (!billing) return null;

  const isFinalized = billing.status === 'FINALIZED';

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200">Current Billing Period</h2>
        <Badge variant={isFinalized ? 'success' : 'info'}>
          {isFinalized ? <><CheckCircle size={12} className="inline mr-1" />Finalized</> : <><Clock size={12} className="inline mr-1" />Active</>}
        </Badge>
      </div>

      {/* Period */}
      <div className="mb-4 flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400">
        <Calendar size={14} />
        <span>{billing.period.month}</span>
        <span className="text-gray-300">·</span>
        <span>{formatDate(billing.period.start)} – {formatDate(billing.period.end)}</span>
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

      {/* Finalized Info */}
      {isFinalized && billing.finalizedAt && (
        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <p className="text-xs text-green-700 dark:text-green-400">
            <span className="font-medium">Finalized on:</span>{' '}
            {formatDate(billing.finalizedAt)}
          </p>
        </div>
      )}
    </div>
  );
};

export default CurrentBillingCard;
