import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listServices, createService, updateService, toggleServiceActive, deleteService } from '../services/serviceService';
import type { NewServicePayload, UpdateServicePayload, Service } from '@/shared/types/database';

export const servicesKeys = {
  all: ['services'] as const
};

export const useServices = () =>
  useQuery<Service[]>({
    queryKey: servicesKeys.all,
    queryFn: listServices
  });

export const useActiveServices = () => {
  const { data, ...rest } = useServices();
  return { data: data?.filter((s) => s.active), ...rest };
};

export const useCreateService = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: NewServicePayload) => createService(payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: servicesKeys.all })
  });
};

export const useUpdateService = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateServicePayload }) => updateService(id, payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: servicesKeys.all })
  });
};

export const useToggleService = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => toggleServiceActive(id, active),
    onSuccess: () => void qc.invalidateQueries({ queryKey: servicesKeys.all })
  });
};

export const useDeleteService = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteService,
    onSuccess: () => void qc.invalidateQueries({ queryKey: servicesKeys.all })
  });
};