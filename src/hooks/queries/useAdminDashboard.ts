import { useQuery } from '@tanstack/react-query';
import DashboardService from '@/services/admin/dashboard.service';
import { queryKeys } from './queryKeys';
import type { AdminSystemHealth, DashboardFinancials, DashboardMetrics, PackageRevenueItem } from '@/types/api';

export function useDashboardMetricsQuery() {
  return useQuery({
    queryKey: queryKeys.dashboard.metrics,
    queryFn: () => DashboardService.getMetrics() as Promise<DashboardMetrics>,
  });
}

export function useDashboardFinancialsQuery() {
  return useQuery({
    queryKey: queryKeys.dashboard.financials,
    queryFn: () => DashboardService.getFinancials() as Promise<DashboardFinancials>,
  });
}

export function useDashboardPackageRevenueQuery() {
  return useQuery({
    queryKey: queryKeys.dashboard.packageRevenue,
    queryFn: () => DashboardService.getRevenueByPackage() as Promise<PackageRevenueItem[]>,
  });
}

export function useDashboardHealthQuery() {
  return useQuery({
    queryKey: queryKeys.dashboard.health,
    queryFn: () => DashboardService.getSystemHealth() as Promise<AdminSystemHealth>,
  });
}
