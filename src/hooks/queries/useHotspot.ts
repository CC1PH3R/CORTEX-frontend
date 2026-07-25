import { useQuery, useQueryClient } from '@tanstack/react-query';
import HotspotAdminService, { type ListHotspotPurchasesFilters } from '@/services/admin/hotspot.service';
import { queryKeys } from './queryKeys';

export function useHotspotPackagesQuery(includeInactive = true) {
  return useQuery({
    queryKey: queryKeys.hotspot.packages(includeInactive),
    queryFn: () => HotspotAdminService.listPackages(includeInactive),
  });
}

export function useHotspotPurchasesQuery(filters: ListHotspotPurchasesFilters = {}) {
  return useQuery({
    queryKey: queryKeys.hotspot.purchases(filters),
    queryFn: () => HotspotAdminService.listPurchases(filters),
  });
}

export function useInvalidateHotspot() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.hotspot.all });
}
