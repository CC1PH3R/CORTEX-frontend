import { useState, useEffect } from 'react';
import TransactionService from '@/services/admin/transaction.service';
import useToast from '@/hooks/useToast';
import type { PaymentCorrection } from '@/types/models';
import type { TransactionRow } from '@/pages/admin/transactions/components/TransactionTable';

type CorrectionHistory = Array<PaymentCorrection & { corrector?: { username: string; email: string } }>;

export default function useTransactions() {
  const toast = useToast();
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [reconciling, setReconciling] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<TransactionRow | null>(null);
  const [correctionHistory, setCorrectionHistory] = useState<CorrectionHistory>([]);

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
  };

  const clearSelectedPayment = () => {
    setSelectedPayment(null);
    setCorrectionHistory([]);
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
      clearSelectedPayment();

      setTimeout(async () => {
        const reconToast = toast.loading('Reconciling corrected payment...');
        try {
          await TransactionService.triggerReconciliation();
          toast.success('Payment reconciled successfully!', { id: reconToast });
        } catch {
          toast.error('Auto-reconciliation failed. Use manual reconcile button.', { id: reconToast });
        }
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
      setCorrectionHistory((response.data as CorrectionHistory) || []);
    } catch (error: unknown) {
      console.error('Failed to fetch history:', error);
      toast.error('Failed to load correction history');
    }
  };

  const handleManualPayment = async (paymentData: {
    mpesaCode: string;
    amount: string;
    name: string;
    phone: string;
    billRefNumber: string;
  }) => {
    const loadingToast = toast.loading('Creating payment...');

    try {
      await TransactionService.createManualPayment({
        ...paymentData,
        amount: parseFloat(paymentData.amount),
      });

      toast.success('Payment created! It will be processed in the next reconciliation.', {
        id: loadingToast,
        duration: 5000,
      });

      await fetchData();
    } catch (error) {
      console.error('Manual payment error:', error);
      const apiError = error as { response?: { data?: { error?: string } } };
      toast.error(apiError.response?.data?.error || 'Failed to create payment', { id: loadingToast });
    }
  };

  const stuckCount = transactions.filter((t) => t.status === 'STUCK').length;
  const pendingCount = transactions.filter((t) => t.status === 'PENDING').length;

  return {
    transactions,
    loading,
    reconciling,
    selectedPayment,
    correctionHistory,
    stuckCount,
    pendingCount,
    fetchData,
    handleReconcile,
    handleFixPayment,
    handleSubmitCorrection,
    handleViewHistory,
    handleManualPayment,
    clearSelectedPayment,
    clearCorrectionHistory: () => setCorrectionHistory([]),
  };
}
