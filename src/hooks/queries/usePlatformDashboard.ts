import { useQuery } from '@tanstack/react-query';
import { analyticsService, billingService, systemService } from '@/services/superadmin';
import { queryKeys } from './queryKeys';
import type {
  BillingOverviewData,
  PlatformAnalyticsData,
  SuperAdminSystemHealth,
} from '@/types/api';

type ServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; data?: unknown };

async function unwrap<T>(result: Promise<ServiceResult<T>> | ServiceResult<T>): Promise<T> {
  const resolved = await result;
  if (!resolved.success) {
    throw new Error(resolved.error || 'Request failed');
  }
  return resolved.data;
}

export function usePlatformAnalyticsQuery() {
  return useQuery({
    queryKey: queryKeys.platform.analytics,
    queryFn: (): Promise<PlatformAnalyticsData> =>
      unwrap(analyticsService.getPlatformAnalytics()),
  });
}

export function usePlatformBillingOverviewQuery() {
  return useQuery({
    queryKey: queryKeys.platform.billingOverview,
    queryFn: (): Promise<BillingOverviewData> =>
      unwrap(billingService.getBillingOverview()),
  });
}

export function usePlatformRevenueTrendQuery() {
  return useQuery({
    queryKey: queryKeys.platform.revenueTrend,
    queryFn: (): Promise<Array<{ month: string; label: string; revenue: number }>> =>
      unwrap(billingService.getRevenueTrend()),
  });
}

export function usePlatformSystemHealthQuery() {
  return useQuery({
    queryKey: queryKeys.platform.systemHealth,
    queryFn: async (): Promise<SuperAdminSystemHealth> => {
      const result = await systemService.getSystemHealth();
      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to fetch system health');
      }
      return result.data;
    },
  });
}
