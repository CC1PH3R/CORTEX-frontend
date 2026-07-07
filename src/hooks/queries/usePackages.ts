import { useQuery, useQueryClient } from '@tanstack/react-query';
import PackageService from '@/services/admin/package.service';
import type { Package } from '@/types/models';
import { queryKeys } from './queryKeys';

export function usePackagesQuery() {
  return useQuery<Package[]>({
    queryKey: queryKeys.packages.all,
    queryFn: () => PackageService.getAll(),
  });
}

export function useInvalidatePackages() {
  const queryClient = useQueryClient();

  return () => queryClient.invalidateQueries({ queryKey: queryKeys.packages.all });
}
