import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CreditCard, Plus, RefreshCw } from 'lucide-react';
import TransactionTable from './components/TransactionTable';
import FixPaymentModal from './components/FixPaymentModal';
import CorrectionHistoryModal from './components/CorrectionHistoryModal';
import ManualPaymentModal from './components/ManualPaymentModal';
import useTransactions from './hooks/useTransactions';
import { Button, PageHeader } from '@/components/ui';
import useModal from '@/hooks/useModal';

export default function Transactions() {
  const [searchParams] = useSearchParams();
  const fixModal = useModal();
  const historyModal = useModal();
  const manualModal = useModal();

  const {
    transactions,
    loading,
    reconciling,
    selectedPayment,
    correctionHistory,
    stuckCount,
    pendingCount,
    handleReconcile,
    handleFixPayment,
    handleSubmitCorrection,
    handleClearStuck,
    handleViewHistory,
    handleManualPayment,
    clearSelectedPayment,
    clearCorrectionHistory,
  } = useTransactions();

  const onFixPayment = (payment: Parameters<typeof handleFixPayment>[0]) => {
    handleFixPayment(payment);
    fixModal.open();
  };

  const onViewHistory = async (payment: Parameters<typeof handleViewHistory>[0]) => {
    await handleViewHistory(payment);
    historyModal.open();
  };

  const onSubmitCorrection = async (correctedBillRef: string, reason: string) => {
    await handleSubmitCorrection(correctedBillRef, reason);
    fixModal.close();
  };

  const onClearStuck = async (reason: string) => {
    const cleared = await handleClearStuck(reason);
    if (cleared) fixModal.close();
  };

  const onManualPayment = async (paymentData: Parameters<typeof handleManualPayment>[0]) => {
    await handleManualPayment(paymentData);
    manualModal.close();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment Transactions"
        subtitle="Manage and track all payment transactions"
        color="emerald"
        icon={<CreditCard size={20} />}
        actions={(
          <div className="flex items-center gap-3">
            <Button variant="success" onClick={() => manualModal.open()}>
              <Plus size={18} />
              Add Payment
            </Button>
            <Button
              onClick={handleReconcile}
              disabled={pendingCount === 0}
              loading={reconciling}
              icon={<RefreshCw size={18} />}
            >
              {reconciling ? 'Reconciling...' : `Reconcile Now (${pendingCount})`}
            </Button>
          </div>
        )}
      />

      {stuckCount > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="text-red-600 dark:text-red-400 flex-shrink-0" size={20} />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-red-900 dark:text-red-300">
                {stuckCount} Stuck Payment{stuckCount !== 1 ? 's' : ''} Require Attention
              </h3>
              <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                These payments couldn't match any client account. Click "Fix" to correct the bill reference number.
              </p>
            </div>
          </div>
        </div>
      )}

      <TransactionTable
        transactions={transactions}
        onFixPayment={onFixPayment}
        onViewHistory={onViewHistory}
        initialFilter={searchParams.get('filter') || undefined}
        loading={loading}
      />

      <FixPaymentModal
        isOpen={fixModal.isOpen && !!selectedPayment}
        payment={selectedPayment}
        onClose={() => { fixModal.close(); clearSelectedPayment(); }}
        onSubmit={onSubmitCorrection}
        onClear={onClearStuck}
      />

      <CorrectionHistoryModal
        isOpen={historyModal.isOpen && !!selectedPayment}
        payment={selectedPayment}
        corrections={correctionHistory}
        onClose={() => { historyModal.close(); clearSelectedPayment(); clearCorrectionHistory(); }}
      />

      <ManualPaymentModal
        isOpen={manualModal.isOpen}
        onClose={manualModal.close}
        onSubmit={onManualPayment}
      />
    </div>
  );
}
