import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './AuthContext';
import { subscribeAccessTokenChange } from '../api/axios';
import {
  createEventStreamClient,
  type EventStreamStatus,
  type RealtimeEventEnvelope,
  type RealtimeEventHandler,
} from '../lib/eventStream';

type Unsubscribe = () => void;

interface EventStreamContextValue {
  status: EventStreamStatus;
  lastEvent: RealtimeEventEnvelope | null;
  /** Subscribe to a domain event type (`connected`, later `payment.updated`, …). */
  subscribe: (eventType: string | '*', handler: RealtimeEventHandler) => Unsubscribe;
  reconnect: () => void;
}

const EventStreamContext = createContext<EventStreamContextValue | undefined>(undefined);

function readAccessToken(): string | null {
  try {
    return localStorage.getItem('token');
  } catch {
    return null;
  }
}

export function EventStreamProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [status, setStatus] = useState<EventStreamStatus>('idle');
  const [lastEvent, setLastEvent] = useState<RealtimeEventEnvelope | null>(null);

  const listenersRef = useRef<Map<string, Set<RealtimeEventHandler>>>(new Map());
  const clientRef = useRef<ReturnType<typeof createEventStreamClient> | null>(null);

  const dispatch = useCallback<RealtimeEventHandler>((eventName, data) => {
    if (
      typeof data === 'object' &&
      data !== null &&
      'type' in data &&
      typeof (data as RealtimeEventEnvelope).type === 'string'
    ) {
      setLastEvent(data as RealtimeEventEnvelope);
    }

    const exact = listenersRef.current.get(eventName);
    if (exact) {
      for (const handler of exact) {
        handler(eventName, data);
      }
    }

    const wildcard = listenersRef.current.get('*');
    if (wildcard) {
      for (const handler of wildcard) {
        handler(eventName, data);
      }
    }
  }, []);

  const subscribe = useCallback((eventType: string | '*', handler: RealtimeEventHandler): Unsubscribe => {
    let set = listenersRef.current.get(eventType);
    if (!set) {
      set = new Set();
      listenersRef.current.set(eventType, set);
    }
    set.add(handler);
    return () => {
      set!.delete(handler);
      if (set!.size === 0) {
        listenersRef.current.delete(eventType);
      }
    };
  }, []);

  useEffect(() => {
    const client = createEventStreamClient({
      getToken: readAccessToken,
      onStatus: setStatus,
      onEvent: dispatch,
    });
    clientRef.current = client;

    if (user?.token || readAccessToken()) {
      client.start();
    }

    const unsubscribeToken = subscribeAccessTokenChange((token) => {
      if (!token) {
        client.stop();
        return;
      }
      // Soft: refresh sseAuth cookie without mass RQ invalidation.
      client.reconnect({ soft: true });
    });

    return () => {
      unsubscribeToken();
      client.stop();
      clientRef.current = null;
    };
  }, [dispatch, user?.id]);

  // Start/stop when auth user appears/disappears without remounting provider identity
  useEffect(() => {
    const client = clientRef.current;
    if (!client) {
      return;
    }
    if (user) {
      client.start();
    } else {
      client.stop();
      setStatus('idle');
      setLastEvent(null);
    }
  }, [user]);

  const reconnect = useCallback(() => {
    clientRef.current?.reconnect();
  }, []);

  const value = useMemo<EventStreamContextValue>(
    () => ({
      status,
      lastEvent,
      subscribe,
      reconnect,
    }),
    [status, lastEvent, subscribe, reconnect]
  );

  return (
    <EventStreamContext.Provider value={value}>{children}</EventStreamContext.Provider>
  );
}

export function useEventStream(): EventStreamContextValue {
  const ctx = useContext(EventStreamContext);
  if (!ctx) {
    throw new Error('useEventStream must be used within EventStreamProvider');
  }
  return ctx;
}

/**
 * Optional status hook that does not throw when outside the provider
 * (e.g. public pages). Returns idle when unavailable.
 */
export function useEventStreamStatus(): EventStreamStatus {
  const ctx = useContext(EventStreamContext);
  return ctx?.status ?? 'idle';
}
