import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import ClientService from '@/services/admin/client.service';
import { extractApiError } from '@/services/utils';
import useToast from '@/hooks/useToast';
import type { Client } from '@/types/models';
import { queryKeys } from './queryKeys';

export function useClientsQuery() {
  return useQuery<Client[]>({
    queryKey: queryKeys.clients.all,
    queryFn: () => ClientService.getAll(),
  });
}

export function useClientQuery(clientId: number | null) {
  return useQuery<Client>({
    queryKey: queryKeys.clients.detail(clientId!),
    queryFn: () => ClientService.getById(clientId!),
    enabled: clientId != null,
  });
}

export function useDeleteClientMutation() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (clientId: number) => ClientService.delete(clientId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clients.all });
      toast.success('Client deleted successfully');
    },
    onError: (error: unknown) => {
      toast.error(extractApiError(error, 'Failed to delete client'));
    },
  });
}

export function useInvalidateClients() {
  const queryClient = useQueryClient();

  return {
    invalidateList: () => queryClient.invalidateQueries({ queryKey: queryKeys.clients.all }),
    invalidateDetail: (clientId: number) =>
      queryClient.invalidateQueries({ queryKey: queryKeys.clients.detail(clientId) }),
    updateClientInCache: (updatedClient: Client) => {
      queryClient.setQueryData<Client[]>(queryKeys.clients.all, (current) => {
        if (!current) return current;
        return current.map((client) => (client.id === updatedClient.id ? updatedClient : client));
      });
      queryClient.setQueryData(queryKeys.clients.detail(updatedClient.id), updatedClient);
    },
    prefetchClient: (clientId: number) =>
      queryClient.fetchQuery({
        queryKey: queryKeys.clients.detail(clientId),
        queryFn: () => ClientService.getById(clientId),
      }),
  };
}
