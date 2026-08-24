import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { getSettings, updateSettings } from '../services/settingsService';
import { signOut } from '@/features/auth/services/authService';
import { Card } from '@/shared/components/ui/Card';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { LoadingSkeleton } from '@/shared/components/feedback/LoadingSkeleton';
import { useToast } from '@/app/providers/ToastProvider';
import { useNavigate } from 'react-router';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings', user?.id],
    queryFn: () => getSettings(user!.id),
    enabled: !!user
  });

  const updateMutation = useMutation({
    mutationFn: (payload: Parameters<typeof updateSettings>[1]) => updateSettings(user!.id, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(['settings', user?.id], data);
      showToast('Ajustes guardados', 'success');
    },
    onError: () => showToast('Error al guardar ajustes', 'error')
  });

  const [form, setForm] = useState({
    business_name: settings?.business_name || 'Nails Studio Vale',
    owner_name: settings?.owner_name || 'Vale',
    currency: settings?.currency || 'CRC',
    work_start: settings?.work_start || '08:00',
    work_end: settings?.work_end || '18:00',
    slot_minutes: settings?.slot_minutes || 30
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const start = form.work_start.slice(0, 5);
    const end = form.work_end.slice(0, 5);
    if (start >= end) {
      showToast('La hora de apertura debe ser anterior a la de cierre.', 'error');
      return;
    }

    updateMutation.mutate(form);
  };

  const handleSignOut = () => {
    void signOut();
    showToast('Sesión cerrada', 'info');
    void navigate('/login');
  };

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Configuración</p>
          <h1 className="text-2xl font-black">Ajustes del negocio</h1>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nombre del negocio" value={form.business_name} onChange={(e) => setForm({ ...form, business_name: e.target.value })} />
          <Input label="Tu nombre" value={form.owner_name} onChange={(e) => setForm({ ...form, owner_name: e.target.value })} />
          <Input
            label="Moneda (código ISO)"
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
            maxLength={3}
            placeholder="CRC"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Apertura"
              type="time"
              value={form.work_start}
              onChange={(e) => setForm({ ...form, work_start: e.target.value })}
            />
            <Input
              label="Cierre"
              type="time"
              value={form.work_end}
              onChange={(e) => setForm({ ...form, work_end: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">Intervalo de agenda</label>
            <select
              className="w-full p-3 rounded-xl border border-[var(--border)] bg-white text-sm"
              value={form.slot_minutes}
              onChange={(e) => setForm({ ...form, slot_minutes: Number(e.target.value) })}
            >
              <option value={15}>15 minutos</option>
              <option value={30}>30 minutos</option>
              <option value={60}>60 minutos</option>
            </select>
          </div>
          <Button type="submit" loading={updateMutation.isPending} className="w-full">Guardar ajustes</Button>
        </form>
      </Card>

      <Card className="bg-[var(--surface-soft)] border-[var(--primary)]/30">
        <div className="space-y-3">
          <p className="font-bold text-[var(--text)]">Instalación en iPhone / Android</p>
          <ol className="space-y-2 text-sm text-[var(--text-muted)] list-decimal list-inside">
            <li>Abrí esta web en Safari (iOS) o Chrome (Android).</li>
            <li>Tocá <strong>Compartir</strong> y luego <strong>"Agregar a pantalla de inicio"</strong>.</li>
            <li>Confirmá el nombre <strong>"NailsVale"</strong> y tocá <strong>Agregar</strong>.</li>
          </ol>
          <div className="pt-2 border-t border-[var(--border)]">
            <p className="text-xs text-[var(--text-faint)]">Cuenta conectada: <strong>{user?.email}</strong></p>
          </div>
        </div>
      </Card>

      <Card className="bg-[var(--danger-bg)] border-[var(--danger-border)]">
        <Button variant="danger" fullWidth onClick={handleSignOut}>
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
          Cerrar sesión
        </Button>
      </Card>
    </div>
  );
};