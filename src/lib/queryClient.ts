import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { Sentry } from '@/lib/sentry';

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      Sentry.captureException(error, {
        tags: { layer: 'react-query-query' },
        extra: { queryKey: JSON.stringify(query.queryKey) },
      });
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      Sentry.captureException(error, {
        tags: { layer: 'react-query-mutation' },
        extra: { mutationKey: JSON.stringify(mutation.options.mutationKey ?? null) },
      });
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
