import { useQuery } from '@tanstack/react-query';
import { queueService, systemService } from '@/services/superadmin';
import { queryKeys } from './queryKeys';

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

/** Ops gauges — short silent poll (Pattern D); no Refresh button. */
const OPS_REFETCH_MS = 15_000;

export function useSystemPageHealthQuery() {
  return useQuery({
    queryKey: queryKeys.platform.systemHealth,
    queryFn: () => unwrap(systemService.getSystemHealth()),
    refetchInterval: OPS_REFETCH_MS,
  });
}

export function useSystemPageJobsQuery() {
  return useQuery({
    queryKey: queryKeys.platform.systemJobs,
    queryFn: () => unwrap(systemService.getJobsStatus()),
    refetchInterval: OPS_REFETCH_MS,
  });
}

export function useSystemPageDatabaseQuery() {
  return useQuery({
    queryKey: queryKeys.platform.systemDatabase,
    queryFn: () => unwrap(systemService.getDatabaseStats()),
    refetchInterval: OPS_REFETCH_MS,
  });
}

export function useSystemPageQueuesQuery() {
  return useQuery({
    queryKey: queryKeys.platform.queues,
    queryFn: () => unwrap(systemService.getQueueHealth()),
    refetchInterval: OPS_REFETCH_MS,
  });
}

export function useJobQueuesHealthQuery() {
  return useQuery({
    queryKey: queryKeys.platform.queues,
    queryFn: () => unwrap(queueService.getQueueHealth()),
    refetchInterval: OPS_REFETCH_MS,
  });
}
