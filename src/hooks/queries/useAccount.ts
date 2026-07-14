import { useQuery } from '@tanstack/react-query';
import billingService from '@/services/admin/billing.service';
import { queryKeys } from './queryKeys';
import type { AccountInfo, BillingHistoryItem, CurrentBillingData } from '@/types/api';

export function useAccountInfoQuery() {
  return useQuery({
    queryKey: queryKeys.account.info,
    queryFn: async (): Promise<AccountInfo> => {
      const response = await billingService.getAccountInfo();
      return response.data as AccountInfo;
    },
  });
}

export function useAccountCurrentBillingQuery() {
  return useQuery({
    queryKey: queryKeys.account.currentBilling,
    queryFn: async (): Promise<CurrentBillingData> => {
      const response = await billingService.getCurrentBilling();
      return response.data as CurrentBillingData;
    },
  });
}

export function useAccountBillingHistoryQuery(limit = 12) {
  return useQuery({
    queryKey: [...queryKeys.account.history, limit] as const,
    queryFn: async (): Promise<BillingHistoryItem[]> => {
      const response = await billingService.getBillingHistory(limit);
      return (response.data as BillingHistoryItem[]) ?? [];
    },
  });
}
