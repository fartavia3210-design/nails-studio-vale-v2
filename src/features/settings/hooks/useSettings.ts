import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSettings, ensureSettings, updateSettings } from '../services/settingsService';
import type { SettingsPayload } from '@/shared/types/database';

export const settingsKeys = {
  byUser: (userId: string) => ['settings', userId] as const
};

export const useSettings = (userId: string | undefined) =>
  useQuery({
    queryKey: settingsKeys.byUser(userId ?? ''),
    queryFn: () => ensureSettings(userId!),
    enabled: Boolean(userId)
  });

export const useUpdateSettings = (userId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: SettingsPayload) => updateSettings(userId, payload),
    onSuccess: (data) => {
      qc.setQueryData(settingsKeys.byUser(userId), data);
      void qc.invalidateQueries({ queryKey: settingsKeys.byUser(userId) });
    }
  });
};

export { getSettings };