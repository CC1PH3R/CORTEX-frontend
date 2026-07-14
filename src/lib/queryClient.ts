import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { captureClientException } from '@/lib/sentry';

/**
 * React Query defaults:
 * - refetchOnWindowFocus: false — SSE + invalidate is the primary freshness path
 * - staleTime 60s — push-covered domains tolerate slightly longer cache; ops gauges
 *   still use their own refetchInterval (15s/60s)
 */
export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      // HTTP failures are already filtered/reported by the Axios interceptor
      if (axios.isAxiosError(error)) return;

      captureClientException(error, {
        tags: { layer: 'react-query-query' },
        extra: { queryKey: JSON.stringify(query.queryKey) },
      });
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (axios.isAxiosError(error)) return;

      captureClientException(error, {
        tags: { layer: 'react-query-mutation' },
        extra: { mutationKey: JSON.stringify(mutation.options.mutationKey ?? null) },
      });
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
