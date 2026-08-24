import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listBlockedSlots, createBlockedSlot, deleteBlockedSlot } from '../services/blockedSlotService';
import type { NewBlockedSlotPayload } from '@/shared/types/database';

export const blockedSlotsKeys = {
  all: ['blocked_slots'] as const
};

export const useBlockedSlots = () =>
  useQuery({
    queryKey: blockedSlotsKeys.all,
    queryFn: listBlockedSlots
  });

export const useCreateBlockedSlot = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: NewBlockedSlotPayload) => createBlockedSlot(payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: blockedSlotsKeys.all })
  });
};

export const useDeleteBlockedSlot = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteBlockedSlot,
    onSuccess: () => void qc.invalidateQueries({ queryKey: blockedSlotsKeys.all })
  });
};