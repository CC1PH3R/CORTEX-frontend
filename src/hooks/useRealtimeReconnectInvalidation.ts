/**
 * On SSE reconnect, invalidate push-covered React Query domains so lists/
 * dashboards resync without a Refresh button (success criterion #9).
 */
import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useEventStream } from '../context/EventStreamContext';
import { queryKeys } from './queries/queryKeys';
import type { EventStreamStatus } from '../lib/eventStreamTypes';

const RECONNECT_FROM: EventStreamStatus[] = ['reconnecting', 'disconnected'];

export function useRealtimeReconnectInvalidation(): void {
  const { status } = useEventStream();
  const queryClient = useQueryClient();
  const prevStatusRef = useRef<EventStreamStatus>(status);

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;

    if (status !== 'connected') return;
    if (!RECONNECT_FROM.includes(prev)) return;

    void queryClient.invalidateQueries({ queryKey: queryKeys.clients.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.packages.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all });
    void queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
    void queryClient.invalidateQueries({ queryKey: queryKeys.creditLedger.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.mikrotik.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.sms.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.account.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.tenants.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.platform.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.audit.all });
  }, [status, queryClient]);
}
