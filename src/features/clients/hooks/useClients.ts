import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listClients, createClient, updateClient, deleteClient } from '../services/clientService';
import type { NewClientPayload, UpdateClientPayload } from '@/shared/types/database';

export const clientsKeys = {
  all: ['clients'] as const
};

export const useClients = () =>
  useQuery({
    queryKey: clientsKeys.all,
    queryFn: listClients
  });

export const useCreateClient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: NewClientPayload) => createClient(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: clientsKeys.all });
    }
  });
};

export const useUpdateClient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateClientPayload }) => updateClient(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: clientsKeys.all });
    }
  });
};

export const useDeleteClient = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteClient,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: clientsKeys.all });
      void qc.invalidateQueries({ queryKey: ['appointments'] });
    }
  });
};