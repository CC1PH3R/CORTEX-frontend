/**
 * Session-level SSE client — EventSource + exponential backoff reconnect.
 * Prefer EventStreamProvider / useEventStream over calling this directly.
 */
import {
  buildEventStreamUrl,
  type EventStreamStatus,
  type RealtimeEventEnvelope,
  type RealtimeEventHandler,
} from './eventStreamTypes';

export type {
  EventStreamStatus,
  RealtimeEventEnvelope,
  RealtimeEventHandler,
} from './eventStreamTypes';
export { buildEventStreamUrl } from './eventStreamTypes';

const BASE_BACKOFF_MS = 1_000;
const MAX_BACKOFF_MS = 30_000;

export type EventStreamReconnectOptions = {
  /**
   * Soft reconnect refreshes the sseAuth cookie via `?token=` without flipping
   * status through `reconnecting`. Used for proactive JWT refresh so RQ
   * reconnect invalidation does not refetch the whole app.
   */
  soft?: boolean;
};

export function createEventStreamClient(options: {
  getToken: () => string | null;
  onStatus: (status: EventStreamStatus) => void;
  onEvent: RealtimeEventHandler;
}): {
  start: () => void;
  stop: () => void;
  reconnect: (opts?: EventStreamReconnectOptions) => void;
} {
  let source: EventSource | null = null;
  let stopped = false;
  let attempt = 0;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let currentUrl: string | null = null;
  /** After first successful auth, cookie can authenticate without ?token=. */
  let cookieAuthReady = false;

  const clearReconnectTimer = () => {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
    }
    reconnectTimer = null;
  };

  const closeSource = () => {
    if (source) {
      source.close();
      source = null;
    }
  };

  const scheduleReconnect = () => {
    if (stopped) {
      return;
    }
    clearReconnectTimer();
    const delay = Math.min(BASE_BACKOFF_MS * 2 ** attempt, MAX_BACKOFF_MS);
    attempt += 1;
    options.onStatus('reconnecting');
    reconnectTimer = setTimeout(() => {
      // cookieAuthReady is cleared on error so this uses ?token= when needed
      connect({ asReconnect: true, forceQueryToken: false });
    }, delay);
  };

  const handleRealtimeEvent = (event: MessageEvent) => {
    let data: RealtimeEventEnvelope | Record<string, unknown> = {};
    try {
      data = JSON.parse(event.data) as RealtimeEventEnvelope;
    } catch {
      data = { raw: event.data };
    }
    const type =
      typeof data === 'object' && data !== null && 'type' in data && typeof data.type === 'string'
        ? data.type
        : 'message';
    options.onEvent(type, data);
  };

  const connect = (opts?: {
    asReconnect?: boolean;
    forceQueryToken?: boolean;
    soft?: boolean;
  }) => {
    if (stopped) {
      return;
    }

    const token = options.getToken();
    const useQueryToken = Boolean(opts?.forceQueryToken) || !cookieAuthReady;
    if (useQueryToken && !token) {
      closeSource();
      options.onStatus('disconnected');
      return;
    }

    const url = buildEventStreamUrl(useQueryToken ? token : null);
    if (source && currentUrl === url && source.readyState === EventSource.OPEN) {
      return;
    }

    closeSource();
    clearReconnectTimer();
    currentUrl = url;
    // Soft auth refresh: keep prior status (usually connected) so reconnect
    // invalidation hooks do not treat JWT refresh as a network drop.
    if (!opts?.soft) {
      options.onStatus(opts?.asReconnect || attempt > 0 ? 'reconnecting' : 'connecting');
    }

    try {
      source = new EventSource(url, { withCredentials: true });
    } catch (error) {
      console.error('[EventStream] Failed to open EventSource:', error);
      scheduleReconnect();
      return;
    }

    source.addEventListener('realtime', handleRealtimeEvent as EventListener);

    source.onopen = () => {
      attempt = 0;
      cookieAuthReady = true;
      options.onStatus('connected');
    };

    source.onerror = () => {
      closeSource();
      // Force ?token= on the next backoff attempt — cookie may be missing/stale.
      cookieAuthReady = false;
      if (stopped) {
        options.onStatus('disconnected');
        return;
      }
      scheduleReconnect();
    };
  };

  return {
    start: () => {
      stopped = false;
      attempt = 0;
      cookieAuthReady = false;
      connect({ forceQueryToken: true });
    },
    stop: () => {
      stopped = true;
      clearReconnectTimer();
      closeSource();
      currentUrl = null;
      cookieAuthReady = false;
      options.onStatus('disconnected');
    },
    reconnect: (opts?: EventStreamReconnectOptions) => {
      stopped = false;
      attempt = 0;
      closeSource();
      clearReconnectTimer();
      connect({
        asReconnect: true,
        forceQueryToken: true,
        soft: opts?.soft === true,
      });
    },
  };
}
