export type EventStreamStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected';

export interface RealtimeEventEnvelope {
  id: string;
  type: string;
  channel: string;
  tenantId?: number | null;
  payload: Record<string, unknown>;
  timestamp: string;
}

export type RealtimeEventHandler = (
  eventName: string,
  data: RealtimeEventEnvelope | Record<string, unknown>
) => void;

/**
 * Build the SSE URL for the realtime event stream.
 * Pass `token` on first connect / access-token refresh; omit it afterward so
 * the httpOnly `sseAuth` cookie authenticates (reduces JWT-in-URL exposure).
 * Dev uses the Vite proxy (`/v1/...`); production uses VITE_API_URL (includes `/v1`).
 */
export function buildEventStreamUrl(token: string | null): string {
  const path = token
    ? `/events/stream?token=${encodeURIComponent(token)}`
    : `/events/stream`;
  if (import.meta.env.DEV) {
    return `/v1${path}`;
  }
  const base = String(import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
  return `${base}${path}`;
}
