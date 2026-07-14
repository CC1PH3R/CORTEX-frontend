import { useQuery, useQueryClient } from '@tanstack/react-query';
import MikroTikService from '@/services/admin/mikrotik.service';
import { queryKeys } from './queryKeys';
import type { IntegrityReport, RouterHealth } from '@/pages/admin/mikrotik/types';

export type { IntegrityReport, RouterHealth };

const DISCONNECTED_HEALTH: RouterHealth = {
  cpuLoad: 'N/A',
  freeMemory: 'N/A',
  totalMemory: 'N/A',
  uptime: 'N/A',
  boardName: 'N/A',
  version: 'N/A',
  status: 'Disconnected',
  lastUpdate: null,
};

/** Light health poll (60s) — integrity updates via SSE, not this interval. */
export function useMikrotikHealthQuery() {
  return useQuery({
    queryKey: queryKeys.mikrotik.health,
    queryFn: async (): Promise<RouterHealth> => {
      const response = await MikroTikService.getHealth();
      if (!response.success) {
        throw new Error(response.message || 'Failed to get router health');
      }
      return (response.data as RouterHealth) || DISCONNECTED_HEALTH;
    },
    refetchInterval: 60_000,
  });
}

export function useMikrotikIntegrityQuery() {
  return useQuery({
    queryKey: queryKeys.mikrotik.integrity,
    queryFn: async (): Promise<IntegrityReport | null> => {
      const response = await MikroTikService.getLastIntegrity();
      if (!response.success) {
        throw new Error(response.message || 'Failed to get last integrity result');
      }
      return (response.data as IntegrityReport) || null;
    },
  });
}

export function useInvalidateMikrotik() {
  const queryClient = useQueryClient();
  return {
    invalidateHealth: () =>
      void queryClient.invalidateQueries({ queryKey: queryKeys.mikrotik.health }),
    invalidateIntegrity: () =>
      void queryClient.invalidateQueries({ queryKey: queryKeys.mikrotik.integrity }),
    setIntegrity: async (report: IntegrityReport | null) => {
      // Cancel in-flight getLastIntegrity so a stale refetch cannot overwrite
      // a fresh runCheck result.
      await queryClient.cancelQueries({ queryKey: queryKeys.mikrotik.integrity });
      queryClient.setQueryData(queryKeys.mikrotik.integrity, report);
    },
  };
}
