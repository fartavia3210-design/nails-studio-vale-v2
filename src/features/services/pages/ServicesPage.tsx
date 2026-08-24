import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { listServices, createService, updateService, toggleServiceActive, deleteService } from '../services/serviceService';
import { Card } from '@/shared/components/ui/Card';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Modal } from '@/shared/components/feedback/Modal';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { LoadingSkeleton } from '@/shared/components/feedback/LoadingSkeleton';
import { useToast } from '@/app/providers/ToastProvider';
import { formatMoney } from '@/shared/lib/money';
import type { Service } from '@/shared/types/database';

export const ServicesPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [editingService, setEditingService] = useState<{ id: string; name: string; durationMinutes: string; price: string; color: string; active: boolean } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: services = [], isLoading } = useQuery<Service[]>({
    queryKey: ['services', user?.id],
    queryFn: () => listServices(),
    enabled: !!user
  });

  const createMutation = useMutation({
    mutationFn: (payload: Parameters<typeof createService>[0]) => createService(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['services'] });
      showToast('Servicio creado', 'success');
    },
    onError: () => showToast('Error al crear servicio', 'error')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof updateService>[1] }) => updateService(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['services'] });
      showToast('Servicio actualizado', 'success');
    },
    onError: () => showToast('Error al actualizar servicio', 'error')
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => toggleServiceActive(id, active),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['services'] });
      showToast('Estado de servicio actualizado', 'success');
    },
    onError: () => showToast('Error al cambiar estado', 'error')
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteService(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['services'] });
      showToast('Servicio eliminado', 'success');
    },
    onError: () => showToast('Error al eliminar servicio', 'error')
  });

  const handleOpenNew = () => {
    setEditingService({ id: '', name: '', durationMinutes: '60', price: '', color: '#f08aa7', active: true });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s: Service) => {
    setEditingService({ id: s.id, name: s.name, durationMinutes: String(s.duration_minutes), price: String(s.price), color: s.color, active: s.active });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingService(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !editingService) return;
    if (!editingService.name.trim()) {
      showToast('El nombre es obligatorio', 'error');
      return;
    }

    const payload = {
      user_id: user.id,
      name: editingService.name.trim(),
      duration_minutes: Number(editingService.durationMinutes) || 60,
      price: Number(editingService.price) || 0,
      color: editingService.color,
      active: editingService.active
    };

    if (editingService.id) {
      void updateMutation.mutate({ id: editingService.id, payload });
    } else {
      void createMutation.mutate(payload);
    }
    handleCloseModal();
  };

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Catálogo</p>
          <h1 className="text-2xl font-black">Servicios ({services.length})</h1>
        </div>
        <Button onClick={handleOpenNew}>Nuevo servicio</Button>
      </div>

      {services.length === 0 ? (
        <EmptyState
          title="Sin servicios"
          text="Crea tu primer servicio para comenzar a usarlo en las citas."
          actionLabel="Crear servicio"
          onAction={handleOpenNew}
        />
      ) : (
        <div className="space-y-3">
          {services.map((service: Service) => (
            <Card key={service.id} className={`p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${!service.active ? 'opacity-50' : ''}`}>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: service.color }} />
                <div>
                  <h3 className="font-bold text-base">{service.name}</h3>
                  <p className="text-sm text-[var(--text-muted)]">
                    {service.duration_minutes} min · {formatMoney(service.price, 'CRC')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <Button
                  size="sm"
                  variant={service.active ? 'outline' : 'ghost'}
                  onClick={() => toggleMutation.mutate({ id: service.id, active: !service.active })}
                >
                  {service.active ? 'Activo' : 'Inactivo'}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleOpenEdit(service)}>Editar</Button>
                <Button size="sm" variant="danger" onClick={() => {
                  if (window.confirm(`¿Eliminar "${service.name}"?`)) deleteMutation.mutate(service.id);
                }}>Eliminar</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingService?.id ? 'Editar Servicio' : 'Nuevo Servicio'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nombre *"
            value={editingService?.name || ''}
            onChange={(e) => setEditingService({ ...editingService!, name: e.target.value })}
            required
          />
          <div className="grid grid-cols-3 gap-2">
            <Input
              label="Duración (min)"
              type="number"
              step="15"
              min="15"
              max="480"
              value={editingService?.durationMinutes || '60'}
              onChange={(e) => setEditingService({ ...editingService!, durationMinutes: e.target.value })}
            />
            <Input
              label="Precio (CRC)"
              type="number"
              min="0"
              value={editingService?.price || ''}
              onChange={(e) => setEditingService({ ...editingService!, price: e.target.value })}
            />
            <Input
              label="Color"
              type="color"
              value={editingService?.color || '#f08aa7'}
              onChange={(e) => setEditingService({ ...editingService!, color: e.target.value })}
              className="h-10 w-full p-1"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={editingService?.active || false}
              onChange={(e) => setEditingService({ ...editingService!, active: e.target.checked })}
              className="w-5 h-5 rounded border-2 border-[var(--border)] text-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]"
            />
            <span className="text-sm text-[var(--text)]">Servicio activo</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={handleCloseModal}>Cancelar</Button>
            <Button type="submit" loading={createMutation.isPending || updateMutation.isPending}>
              {editingService?.id ? 'Guardar cambios' : 'Crear servicio'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};