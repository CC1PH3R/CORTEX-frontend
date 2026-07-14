import { useQuery } from '@tanstack/react-query';
import { auditService } from '@/services/superadmin';
import AuditLogService from '@/services/admin/auditLog.service';
import { queryKeys } from './queryKeys';
import type { AuditLog } from '@/types/models';
import type { ActivityLogStats } from '@/types/api';

type ServiceResult<T> =
  | { success: true; data: T; pagination?: AuditLogsPagination }
  | { success: false; error: string; data?: unknown };

export type AuditLogsPagination = {
  page: number;
  limit: number;
  total: number;
  pages: number;
};

export type AuditLogWithRelations = AuditLog & {
  user?: { username: string; email: string; id: number } | null;
  tenant?: { displayName: string; id: number } | null;
};

export type PlatformAuditLogsResult = {
  data: AuditLogWithRelations[];
  pagination: AuditLogsPagination;
};

export type ActivityLogsResult = {
  data: AuditLog[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

async function unwrapPlatform(
  result: Promise<ServiceResult<AuditLogWithRelations[]>> | ServiceResult<AuditLogWithRelations[]>
): Promise<PlatformAuditLogsResult> {
  const resolved = await result;
  if (!resolved.success) {
    throw new Error(resolved.error || 'Failed to fetch audit logs');
  }
  return {
    data: resolved.data ?? [],
    pagination: resolved.pagination ?? { page: 1, limit: 50, total: 0, pages: 0 },
  };
}

export function usePlatformAuditLogsQuery(page: number, limit: number) {
  return useQuery({
    queryKey: queryKeys.audit.platformLogs({ page, limit }),
    queryFn: () => unwrapPlatform(auditService.getAuditLogs({ page, limit })),
  });
}

export function useActivityLogsQuery(page: number, limit: number, filter: string) {
  return useQuery({
    queryKey: queryKeys.audit.activityLogs({ page, limit, filter }),
    queryFn: async (): Promise<ActivityLogsResult> => {
      const logsRes = await AuditLogService.getLogs({
        page: String(page),
        limit: String(limit),
        success: filter === 'all' ? undefined : String(filter === 'success'),
      });
      return {
        data: logsRes.data ?? [],
        pagination: logsRes.pagination,
      };
    },
  });
}

export function useActivityLogStatsQuery(days = 30) {
  return useQuery({
    queryKey: queryKeys.audit.activityStats(days),
    queryFn: async (): Promise<ActivityLogStats> => {
      const statsRes = await AuditLogService.getStats(days);
      return statsRes.data as ActivityLogStats;
    },
  });
}
