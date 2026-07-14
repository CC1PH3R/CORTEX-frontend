/**
 * Maps realtime domain events → React Query invalidation.
 * Industry pattern (TanStack Query + push): stream is a signal; REST remains source of truth.
 */
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useEventStream } from '../context/EventStreamContext';
import { queryKeys } from './queries/queryKeys';
import type { RealtimeEventEnvelope, RealtimeEventHandler } from '../lib/eventStream';

function asEnvelope(
  data: RealtimeEventEnvelope | Record<string, unknown>
): RealtimeEventEnvelope | null {
  if (
    typeof data === 'object' &&
    data !== null &&
    'type' in data &&
    typeof (data as RealtimeEventEnvelope).type === 'string'
  ) {
    return data as RealtimeEventEnvelope;
  }
  return null;
}

function clientIdFromPayload(data: RealtimeEventEnvelope | Record<string, unknown>): number | undefined {
  const envelope = asEnvelope(data);
  const payload = envelope?.payload ?? data;
  if (typeof payload !== 'object' || payload === null) {
    return undefined;
  }
  const raw = (payload as Record<string, unknown>).clientId;
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : undefined;
}

const PAYMENT_EVENTS = [
  'payment.created',
  'payment.status_changed',
  'payment.corrected',
] as const;

const SUBSCRIPTION_EVENTS = [
  'subscription.created',
  'subscription.status_changed',
] as const;

const CLIENT_EVENTS = [
  'client.created',
  'client.updated',
  'client.deleted',
  'client.router_status_changed',
  'credit.updated',
  'grace.granted',
  'grace.revoked',
  'grace.expired',
] as const;

/** Money/status events that move admin dashboard aggregates */
const ADMIN_DASHBOARD_EVENTS = [
  ...PAYMENT_EVENTS,
  ...SUBSCRIPTION_EVENTS,
  'credit.updated',
  'client.created',
  'client.deleted',
] as const;

const PLATFORM_EVENTS = [
  'tenant.created',
  'tenant.updated',
  'tenant.status_changed',
  'tenant.tier_changed',
  'tenant.deleted',
  'tenant.credentials_updated',
  'billing_cycle.marked_paid',
  'billing_cycle.finalized',
  'platform.analytics.invalidate',
] as const;

/**
 * Subscribe once under EventStreamProvider. Invalidates active query caches
 * so admin lists and dashboards refresh without a manual Refresh button.
 */
export function useRealtimeQueryInvalidation(): void {
  const { subscribe } = useEventStream();
  const queryClient = useQueryClient();

  useEffect(() => {
    const invalidateAdminDashboard = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    };

    const invalidatePlatform = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.platform.all });
    };

    const invalidateTransactions = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all });
      invalidateAdminDashboard();
    };

    const invalidateSubscriptionsAndClients: RealtimeEventHandler = (_event, data) => {
      void queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.clients.all });
      const clientId = clientIdFromPayload(data);
      if (clientId !== undefined) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.clients.detail(clientId) });
      }
      invalidateAdminDashboard();
    };

    const invalidateClients: RealtimeEventHandler = (_event, data) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.clients.all });
      const clientId = clientIdFromPayload(data);
      if (clientId !== undefined) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.clients.detail(clientId) });
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.creditLedger.all });
      if (
        data &&
        typeof data === 'object' &&
        'type' in data &&
        ADMIN_DASHBOARD_EVENTS.includes(
          (data as RealtimeEventEnvelope).type as (typeof ADMIN_DASHBOARD_EVENTS)[number]
        )
      ) {
        invalidateAdminDashboard();
      }
    };

    const invalidateMikrotikIntegrity = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.mikrotik.integrity });
    };

    const unsubs = [
      ...PAYMENT_EVENTS.map((type) => subscribe(type, invalidateTransactions)),
      ...SUBSCRIPTION_EVENTS.map((type) => subscribe(type, invalidateSubscriptionsAndClients)),
      ...CLIENT_EVENTS.map((type) => subscribe(type, invalidateClients)),
      subscribe('dashboard.invalidate', () => invalidateAdminDashboard()),
      ...PLATFORM_EVENTS.map((type) => subscribe(type, invalidatePlatform)),
      subscribe('integrity.report_updated', invalidateMikrotikIntegrity),
      subscribe('client.router_status_changed', invalidateMikrotikIntegrity),
    ];

    return () => {
      for (const unsub of unsubs) {
        unsub();
      }
    };
  }, [subscribe, queryClient]);
}
