import { useState } from 'react';
import { Calendar, Users, ChevronRight, X } from 'lucide-react';
import { Modal, ModalHeader, ModalBody } from '../../../../components/ui/Modal';
import EmptyState from '../../../../components/ui/EmptyState';
import { formatDate } from '../../../../utils/formatters';

type HistoryItem = {
  id: number;
  period: string;
  startDate: string;
  endDate: string;
  activeClients: number;
  pricePerClient: number;
  totalAmount: number;
  finalizedAt: string;
  paymentStatus?: 'PAID' | 'UNPAID';
};

const CycleRow = ({ cycle, compact = false }: { cycle: HistoryItem; compact?: boolean }) => (
  <div className={`flex items-center justify-between gap-4 ${compact ? 'py-3' : 'py-3.5'} ${compact ? 'border-b border-gray-100 dark:border-slate-700/50 last:border-0' : ''}`}>
    <div className="flex items-center gap-2.5 min-w-0">
      <Calendar size={15} className="text-gray-400 dark:text-slate-500 flex-shrink-0" />
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">{cycle.period}</p>
        <p className="text-xs text-gray-400 dark:text-slate-500">
          {formatDate(cycle.startDate)} – {formatDate(cycle.endDate)}
        </p>
      </div>
    </div>
    <div className="flex items-center gap-4 flex-shrink-0">
      <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 dark:bg-blue-900/30 rounded text-blue-700 dark:text-blue-300">
        <Users size={12} />
        <span className="text-xs font-medium">{cycle.activeClients}</span>
      </div>
      <span className="text-xs text-gray-500 dark:text-slate-400">
        KES {cycle.pricePerClient}/client
      </span>
      {cycle.paymentStatus && (
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
          cycle.paymentStatus === 'PAID'
            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
        }`}>
          {cycle.paymentStatus === 'PAID' ? 'Paid' : 'Unpaid'}
        </span>
      )}
      <span className="text-xs text-gray-400 dark:text-slate-500 w-14 text-right">
        {new Date(cycle.finalizedAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}
      </span>
    </div>
  </div>
);

const BillingHistoryTable = ({ history, loading }: { history?: HistoryItem[]; loading?: boolean }) => {
  const [showAll, setShowAll] = useState(false);

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6 animate-pulse">
        <div className="h-5 bg-gray-200 dark:bg-slate-600 rounded w-36 mb-4" />
        <div className="h-14 bg-gray-100 dark:bg-slate-700 rounded" />
      </div>
    );
  }

  if (!history || history.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200 mb-4">Billing History</h2>
        <EmptyState
          icon={<Calendar size={40} className="text-gray-300" />}
          title="No billing history"
          description="History will appear after your first billing cycle is finalized."
        />
      </div>
    );
  }

  const latest = history[0];
  const older = history.slice(1);

  return (
    <>
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200">Billing History</h2>
          {older.length > 0 && (
            <button
              onClick={() => setShowAll(true)}
              className="flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              View all {history.length} cycles
              <ChevronRight size={14} />
            </button>
          )}
        </div>

        <CycleRow cycle={latest} />
      </div>

      {/* Full history modal */}
      <Modal isOpen={showAll} onClose={() => setShowAll(false)} size="md">
        <ModalHeader>
          <div className="flex items-center justify-between w-full">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">Billing History</h2>
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">{history.length} billing cycles</p>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="divide-y divide-gray-100 dark:divide-slate-700">
            {history.map(cycle => (
              <CycleRow key={cycle.id} cycle={cycle} compact />
            ))}
          </div>
        </ModalBody>
      </Modal>
    </>
  );
};

export default BillingHistoryTable;
