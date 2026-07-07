import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import TransactionService from '@/services/admin/transaction.service';
import { unwrapApiData, unwrapApiList } from '@/services/utils';
import useToast from '@/hooks/useToast';
import type { TransactionRow } from '@/pages/admin/transactions/components/TransactionTable';
import { queryKeys } from './queryKeys';

async function fetchTransactions(): Promise<TransactionRow[]> {
  const response = await TransactionService.getAll();
  return unwrapApiList<TransactionRow>(response);
}

export function useTransactionsQuery() {
  return useQuery<TransactionRow[]>({
    queryKey: queryKeys.transactions.all,
    queryFn: fetchTransactions,
  });
}

export function useInvalidateTransactions() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all });
}

export function useReconcileTransactionsMutation() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: () => TransactionService.triggerReconciliation(),
    onSuccess: async (response) => {
      const reconciliation = unwrapApiData<{ succeeded?: number; failed?: number }>(response)
        ?? { succeeded: 0, failed: 0 };
      toast.success(
        `Reconciliation completed: ${reconciliation.succeeded ?? 0} succeeded, ${reconciliation.failed ?? 0} failed`,
        { duration: 5000 }
      );
      await queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all });
    },
    onError: () => {
      toast.error('Reconciliation failed');
    },
  });
}
