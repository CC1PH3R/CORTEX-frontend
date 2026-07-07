import { useQuery, useQueryClient } from '@tanstack/react-query';
import SubscriptionService from '@/services/admin/subscription.service';
import type { Subscription } from '@/types/models';
import { queryKeys } from './queryKeys';

export type SubscriptionFilters = {
  status?: string;
  startDate?: string | null;
  endDate?: string | null;
};

async function fetchSubscriptions(filters: SubscriptionFilters): Promise<Subscription[]> {
  const params: Record<string, string | number> = {
    ...(filters.status && filters.status !== 'ALL' ? { status: filters.status } : {}),
    ...(filters.startDate ? { startDate: filters.startDate } : {}),
    ...(filters.endDate ? { endDate: filters.endDate } : {}),
  };

  const response = await SubscriptionService.getAll(params);
  if (response?.data) {
    return Array.isArray(response.data) ? response.data as Subscription[] : [response.data as Subscription];
  }
  return [];
}

export function useSubscriptionsQuery(filters: SubscriptionFilters) {
  return useQuery<Subscription[]>({
    queryKey: queryKeys.subscriptions.list(filters),
    queryFn: () => fetchSubscriptions(filters),
  });
}

export function useInvalidateSubscriptions() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
}
