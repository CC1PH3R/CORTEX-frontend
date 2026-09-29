import { useState } from 'react';
import TransactionService from '@/services/admin/transaction.service';
import { unwrapApiList } from '@/services/utils';
import {
  useInvalidateTransactions,
  useReconcileTransactionsMutation,
  useTransactionsQuery,
} from '@/hooks/queries';
import useToast from '@/hooks/useToast';
import type { PaymentCorrection } from '@/types/models';
import type { TransactionRow } from '@/pages/admin/transactions/components/TransactionTable';

type CorrectionHistory = Array<PaymentCorrection & { corrector?: { username: string; email: string } }>;

export default function useTransactions() {
  const toast = useToast();
  const [selectedPayment, setSelectedPayment] = useState<TransactionRow | null>(null);
  const [correctionHistory, setCorrectionHistory] = useState<CorrectionHistory>([]);

  const { data: transactions = [], isLoading: loading } = useTransactionsQuery();
  const reconcileMutation = useReconcileTransactionsMutation();
  const invalidateTransactions = useInvalidateTransactions();

  const handleReconcile = async () => {
    const loadingToast = toast.loading('Reconciling pending payments...');
    try {
      await reconcileMutation.mutateAsync();
      toast.dismiss(loadingToast);
    } catch {
      toast.dismiss(loadingToast);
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
        await invalidateTransactions();
      }, 1000);
    } catch (error) {
      console.error('Correction error:', error);
      const apiError = error as { response?: { data?: { error?: string } } };
      toast.error(apiError.response?.data?.error || 'Failed to correct payment', { id: loadingToast });
    }
  };

  const handleClearStuck = async (reason: string): Promise<boolean> => {
    const loadingToast = toast.loading('Clearing stuck payment...');

    try {
      await TransactionService.clearPayment(selectedPayment!.id, reason);
      toast.success('Stuck payment cleared. It was not applied to an account.', { id: loadingToast });
      clearSelectedPayment();
      await invalidateTransactions();
      return true;
    } catch (error) {
      console.error('Clear stuck payment error:', error);
      const apiError = error as { response?: { data?: { error?: string } } };
      toast.error(apiError.response?.data?.error || 'Failed to clear stuck payment', { id: loadingToast });
      return false;
    }
  };

  const handleViewHistory = async (payment: TransactionRow) => {
    setSelectedPayment(payment);

    try {
      const response = await TransactionService.getCorrectionHistory(payment.id);
      setCorrectionHistory(unwrapApiList(response));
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

      await invalidateTransactions();
    } catch (error) {
      console.error('Manual payment error:', error);
      const apiError = error as { response?: { data?: { error?: string } } };
      toast.error(apiError.response?.data?.error || 'Failed to create payment', { id: loadingToast });
    }
  };

  const stuckCount = transactions.filter(
    (t) => t.status === 'STUCK' && t.paymentType !== 'HOTSPOT'
  ).length;
  const pendingCount = transactions.filter((t) => t.status === 'PENDING').length;

  return {
    transactions,
    loading,
    reconciling: reconcileMutation.isPending,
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
    clearCorrectionHistory: () => setCorrectionHistory([]),
  };
}
