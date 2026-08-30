/**
 * Bridges SSE notification.* events into NotificationContext.
 * Must mount under both NotificationProvider and EventStreamProvider
 * (DashboardLayout).
 */
import { useEffect, useRef } from 'react';
import { useEventStream } from './EventStreamContext';
import { URGENT_NOTIFICATION_TYPES, useNotifications } from './NotificationContext';
import { useAuth } from './AuthContext';
import type { RealtimeEventEnvelope, RealtimeEventHandler } from '../lib/eventStream';
import type { EventStreamStatus } from '../lib/eventStreamTypes';

function payloadRecord(
  data: RealtimeEventEnvelope | Record<string, unknown>
): Record<string, unknown> | null {
  if (typeof data !== 'object' || data === null) return null;
  if ('type' in data && 'payload' in data) {
    const payload = (data as RealtimeEventEnvelope).payload;
    if (typeof payload === 'object' && payload !== null) {
      return payload as Record<string, unknown>;
    }
    return null;
  }
  return data as Record<string, unknown>;
}

function unreadFromPayload(data: RealtimeEventEnvelope | Record<string, unknown>): number | undefined {
  const payload = payloadRecord(data);
  const raw = payload?.unreadCount;
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : undefined;
}

function toastOnCreated(data: RealtimeEventEnvelope | Record<string, unknown>): boolean {
  const payload = payloadRecord(data);
  const type = payload?.type;
  // Urgent types already open the blocking modal — skip the extra toast.
  return !(typeof type === 'string' && URGENT_NOTIFICATION_TYPES.has(type));
}

export function NotificationRealtimeBridge() {
  const { user } = useAuth();
  const { subscribe, status } = useEventStream();
  const { resyncBell, applyUnreadCount } = useNotifications();
  const prevStatusRef = useRef<EventStreamStatus>(status);

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') return;

    const onCreated: RealtimeEventHandler = (_event, data) => {
      const count = unreadFromPayload(data);
      const shouldToast = toastOnCreated(data);
      if (count !== undefined) {
        applyUnreadCount(count, shouldToast);
        void resyncBell({ skipUnread: true, refreshList: true });
      } else {
        void resyncBell({ toastOnNew: shouldToast, refreshList: true });
      }
    };

    const onReadOrDeleted: RealtimeEventHandler = (_event, data) => {
      const count = unreadFromPayload(data);
      if (count !== undefined) {
        applyUnreadCount(count, false);
        void resyncBell({ skipUnread: true, refreshList: true });
      } else {
        void resyncBell({ toastOnNew: false, refreshList: true });
      }
    };

    const unsubs = [
      subscribe('notification.created', onCreated),
      subscribe('notification.read', onReadOrDeleted),
      subscribe('notification.deleted', onReadOrDeleted),
    ];

    return () => {
      for (const unsub of unsubs) unsub();
    };
  }, [user, subscribe, resyncBell, applyUnreadCount]);

  // Reconnect (including proactive token refresh) → resync bell.
  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;

    if (!user || user.role !== 'ADMIN') return;
    if (status !== 'connected') return;
    if (prev !== 'reconnecting' && prev !== 'disconnected') return;

    void resyncBell({ toastOnNew: false, refreshList: true });
  }, [status, user, resyncBell]);

  return null;
}
