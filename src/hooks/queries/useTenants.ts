import { useQuery } from '@tanstack/react-query';
import { tenantService } from '@/services/superadmin';
import { queryKeys } from './queryKeys';
import type { Tenant } from '@/types/models';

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

export type TenantListResult = {
  data: Tenant[];
  pagination: { page: number; limit: number; total: number; pages: number };
};

export type TenantListFilters = {
  page: number;
  limit: number;
  status?: string;
  search?: string;
};

export function useTenantsQuery(filters: TenantListFilters) {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };
  if (filters.status && filters.status !== 'ALL') {
    params.status = filters.status;
  }
  if (filters.search) {
    params.search = filters.search;
  }

  return useQuery({
    queryKey: queryKeys.tenants.list({
      page: filters.page,
      limit: filters.limit,
      status: filters.status ?? 'ALL',
      search: filters.search ?? '',
    }),
    queryFn: async (): Promise<TenantListResult> => {
      const result = await unwrap(tenantService.getAllTenants(params));
      return {
        data: (result.data as Tenant[]) ?? [],
        pagination: result.pagination as TenantListResult['pagination'],
      };
    },
  });
}

export function useTenantDetailQuery(tenantId: number) {
  return useQuery({
    queryKey: queryKeys.tenants.detail(tenantId),
    enabled: Number.isFinite(tenantId) && tenantId > 0,
    queryFn: () => unwrap(tenantService.getTenantById(tenantId)),
  });
}

export function useTenantCredentialsQuery(tenantId: number) {
  return useQuery({
    queryKey: queryKeys.tenants.credentials(tenantId),
    enabled: Number.isFinite(tenantId) && tenantId > 0,
    queryFn: () => unwrap(tenantService.getTenantCredentials(tenantId)),
  });
}
