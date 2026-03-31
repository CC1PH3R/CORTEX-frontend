import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import TransactionService from '../../../services/admin/transaction.service';
import TransactionTable, { type TransactionRow } from './components/TransactionTable';
import FixPaymentModal from './components/FixPaymentModal';
import CorrectionHistoryModal from './components/CorrectionHistoryModal';
import ManualPaymentModal from './components/ManualPaymentModal';
import { Button } from '../../../components/ui/Button';
import useModal from '../../../hooks/useModal';
import useToast from '../../../hooks/useToast';
import { RefreshCw, AlertCircle, Plus, CreditCard } from 'lucide-react';
import PageHeader from '../../../components/ui/PageHeader';
import type { PaymentCorrection } from '../../../types/models';

export default function Transactions() {
  const [searchParams] = useSearchParams();
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [reconciling, setReconciling] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<TransactionRow | null>(null);
  const [correctionHistory, setCorrectionHistory] = useState<Array<PaymentCorrection & { corrector?: { username: string; email: string } }>>([]);

  const toast = useToast();
  const fixModal = useModal();
  const historyModal = useModal();
  const manualModal = useModal();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await TransactionService.getAll();
      setTransactions((response.data as TransactionRow[]) || []);
    } catch (error: unknown) {
      console.error('Error fetching transactions:', error);
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleReconcile = async () => {
    const loadingToast = toast.loading('Reconciling pending payments...');
    setReconciling(true);
    
    try {
      const response = await TransactionService.triggerReconciliation();
      
      const reconciliation = (response.data || { succeeded: 0, failed: 0 }) as { succeeded: number; failed: number };
      toast.success(
        `Reconciliation completed: ${reconciliation.succeeded} succeeded, ${reconciliation.failed} failed`,
        { id: loadingToast, duration: 5000 }
      );
      
      // Refresh data
      await fetchData();
      
    } catch (error: unknown) {
      console.error('Reconciliation error:', error);
      toast.error('Reconciliation failed', { id: loadingToast });
    } finally {
      setReconciling(false);
    }
  };

  const handleFixPayment = (payment: TransactionRow) => {
    setSelectedPayment(payment);
    fixModal.open();
  };

  const handleSubmitCorrection = async (correctedBillRef: string, reason: string) => {
    const loadingToast = toast.loading('Applying correction...');
    
    try {
      await TransactionService.correctPayment(
        selectedPayment!.id,
        correctedBillRef,
        reason
      );
      
      toast.success('Payment corrected! Processing...', { id: loadingToast });
      
      // Close modal
      fixModal.close();
      setSelectedPayment(null);
      
      // Wait a moment for user to see success message
      setTimeout(async () => {
        // Auto-trigger reconciliation
        const reconToast = toast.loading('Reconciling corrected payment...');
        try {
          await TransactionService.triggerReconciliation();
          toast.success('Payment reconciled successfully!', { id: reconToast });
        } catch {
          toast.error('Auto-reconciliation failed. Use manual reconcile button.', { id: reconToast });
        }
        
        // Refresh data
        await fetchData();
      }, 1000);
      
    } catch (error) {
      console.error('Correction error:', error);
      const apiError = error as { response?: { data?: { error?: string } } };
      toast.error(apiError.response?.data?.error || 'Failed to correct payment', { id: loadingToast });
    }
  };

  const handleViewHistory = async (payment: TransactionRow) => {
    setSelectedPayment(payment);
    
    try {
      const response = await TransactionService.getCorrectionHistory(payment.id);
      setCorrectionHistory((response.data as Array<PaymentCorrection & { corrector?: { username: string; email: string } }>) || []);
      historyModal.open();
    } catch (error: unknown) {
      console.error('Failed to fetch history:', error);
      toast.error('Failed to load correction history');
    }
  };

  const handleManualPayment = async (paymentData: { mpesaCode: string; amount: string; name: string; phone: string; billRefNumber: string }) => {
    const loadingToast = toast.loading('Creating payment...');
    
    try {
      await TransactionService.createManualPayment({
        ...paymentData,
        amount: parseFloat(paymentData.amount)
      });
      
      toast.success('Payment created! It will be processed in the next reconciliation.', { 
        id: loadingToast,
        duration: 5000 
      });
      
      manualModal.close();
      
      // Refresh data
      await fetchData();
      
    } catch (error) {
      console.error('Manual payment error:', error);
      const apiError = error as { response?: { data?: { error?: string } } };
      toast.error(apiError.response?.data?.error || 'Failed to create payment', { id: loadingToast });
    }
  };

  const stuckCount = transactions.filter(t => t.status === 'STUCK').length;
  const pendingCount = transactions.filter(t => t.status === 'PENDING').length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <PageHeader
        title="Payment Transactions"
        subtitle="Manage and track all payment transactions"
        color="emerald"
        icon={<CreditCard size={20} />}
        actions={
          <div className="flex items-center gap-3">
            <Button variant="success" onClick={() => manualModal.open()}>
              <Plus size={18} />
              Add Payment
            </Button>
            <Button
              onClick={handleReconcile}
              disabled={reconciling || pendingCount === 0}
            >
              <RefreshCw size={18} className={reconciling ? 'animate-spin' : ''} />
              {reconciling ? 'Reconciling...' : `Reconcile Now (${pendingCount})`}
            </Button>
          </div>
        }
      />

      {/* Alert for stuck payments */}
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

      {/* Table */}
      <TransactionTable
        transactions={transactions}
        onFixPayment={handleFixPayment}
        onViewHistory={handleViewHistory}
        initialFilter={searchParams.get('filter') || undefined}
        loading={loading}
      />

      {/* Fix Payment Modal */}
      <FixPaymentModal
        isOpen={fixModal.isOpen && !!selectedPayment}
        payment={selectedPayment}
        onClose={() => { fixModal.close(); setSelectedPayment(null); }}
        onSubmit={handleSubmitCorrection}
      />

      {/* Correction History Modal */}
      <CorrectionHistoryModal
        isOpen={historyModal.isOpen && !!selectedPayment}
        payment={selectedPayment}
        corrections={correctionHistory}
        onClose={() => { historyModal.close(); setSelectedPayment(null); setCorrectionHistory([]); }}
      />

      {/* Manual Payment Modal */}
      <ManualPaymentModal
        isOpen={manualModal.isOpen}
        onClose={manualModal.close}
        onSubmit={handleManualPayment}
      />
    </div>
  );
}
