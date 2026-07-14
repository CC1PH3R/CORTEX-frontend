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

/**
 * Subscribe once under EventStreamProvider. Invalidates active query caches
 * so admin lists refresh without a manual Refresh button.
 */
export function useRealtimeQueryInvalidation(): void {
  const { subscribe } = useEventStream();
  const queryClient = useQueryClient();

  useEffect(() => {
    const invalidateTransactions = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all });
    };

    const invalidateSubscriptionsAndClients: RealtimeEventHandler = (_event, data) => {
      void queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.clients.all });
      const clientId = clientIdFromPayload(data);
      if (clientId !== undefined) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.clients.detail(clientId) });
      }
    };

    const invalidateClients: RealtimeEventHandler = (_event, data) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.clients.all });
      const clientId = clientIdFromPayload(data);
      if (clientId !== undefined) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.clients.detail(clientId) });
      }
      // Credit ledger page listens separately (not on React Query yet)
      void queryClient.invalidateQueries({ queryKey: queryKeys.creditLedger.all });
    };

    const unsubs = [
      ...PAYMENT_EVENTS.map((type) => subscribe(type, invalidateTransactions)),
      ...SUBSCRIPTION_EVENTS.map((type) => subscribe(type, invalidateSubscriptionsAndClients)),
      ...CLIENT_EVENTS.map((type) => subscribe(type, invalidateClients)),
    ];

    return () => {
      for (const unsub of unsubs) {
        unsub();
      }
    };
  }, [subscribe, queryClient]);
}
