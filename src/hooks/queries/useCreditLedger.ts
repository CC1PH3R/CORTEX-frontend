import { useQuery, useQueryClient } from '@tanstack/react-query';
import CreditLedgerService from '@/services/admin/creditLedger.service';
import { queryKeys } from './queryKeys';
import type { Client, CreditLedger } from '@/types/models';

interface ClientWithBalance extends Client {
  creditBalance: number;
}

interface BalanceData {
  client: ClientWithBalance;
  transactions: CreditLedger[];
  hasSufficientBalance: boolean;
}

export function useClientsWithBalanceQuery() {
  return useQuery({
    queryKey: queryKeys.creditLedger.withBalance,
    queryFn: async () => {
      const response = await CreditLedgerService.getClientsWithBalance();
      return (response.data || []) as ClientWithBalance[];
    },
  });
}

export function useCreditBalanceQuery(clientId: number | null) {
  return useQuery({
    queryKey: queryKeys.creditLedger.balance(clientId ?? 0),
    enabled: clientId != null,
    queryFn: async () => {
      const response = await CreditLedgerService.getClientBalance(clientId!, 50);
      return response.data as BalanceData;
    },
  });
}

export function useInvalidateCreditLedger() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.creditLedger.all });
}
