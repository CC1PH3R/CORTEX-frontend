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
