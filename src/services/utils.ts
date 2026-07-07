import axios from 'axios';

/**
 * Extract error message from an unknown catch-clause error.
 * Used by service classes that wrap API calls in try/catch.
 */
export function extractApiError(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error || error.response?.data?.message || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}

/** Unwrap `{ data: T }` API envelopes or pass through direct payloads. */
export function unwrapApiData<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

/** Unwrap list payloads that may be a raw array or `{ data: T[] }`. */
export function unwrapApiList<T>(payload: unknown): T[] {
  const data = unwrapApiData<T[] | T>(payload);
  if (Array.isArray(data)) return data;
  return data != null ? [data] : [];
}
