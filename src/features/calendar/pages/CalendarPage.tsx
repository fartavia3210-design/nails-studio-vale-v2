import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '@/app/providers/AuthProvider';
import { useSettings } from '@/features/settings/hooks/useSettings';
import { useAppointments } from '@/features/appointments/hooks/useAppointments';
import { useBlockedSlots } from '@/features/blocked-slots/hooks/useBlockedSlots';
import { useAppointmentsRealtime } from '@/features/appointments/hooks/useAppointmentsRealtime';

import { AppointmentCard } from '@/features/appointments/components/AppointmentCard';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { TimeSelect } from '@/shared/components/ui/TimeSelect';

import {
  formatDateLong,
  todayISO,
  getMonthCalendarDates,
  getWeekDates,
  getDayNumber,
  formatMonthTitle,
  formatWeekRange,
  formatShortWeekDayUpper,
  isSameMonth,
  sortByStartTime
} from '@/shared/lib/date';
import { formatTimeRange12h } from '@/shared/lib/time';
import { formatMoney } from '@/shared/lib/money';
import type { AppointmentWithDetails } from '@/shared/types/database';

type CalendarMode = 'month' | 'week';

export const CalendarPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const settingsQuery = useSettings(user?.id);
  const appointmentsQuery = useAppointments();
  const blockedSlotsQuery = useBlockedSlots();

  useAppointmentsRealtime(user?.id);

  const [selectedDate, setSelectedDate] = useState(() => searchParams.get('fecha') ?? todayISO());
  const [mode, setMode] = useState<CalendarMode>('month');
  const [blockForm, setBlockForm] = useState({
    date: selectedDate,
    startTime: '12:00',
    endTime: '13:00',
    reason: ''
  });
  const [showBlockForm, setShowBlockForm] = useState(false);

  const settings = settingsQuery.data;
  const appointments = appointmentsQuery.data ?? [];
  const blockedSlots = blockedSlotsQuery.data ?? [];

  const loading = settingsQuery.isLoading || appointmentsQuery.isLoading || blockedSlotsQuery.isLoading;

  const appointmentsWithDetails: AppointmentWithDetails[] = useMemo(() => {
    return sortByStartTime(appointments).map((appointment) => ({
      ...appointment,
      client: undefined,
      service: undefined
    }));
  }, [appointments]);

  const visibleDates = useMemo(
    () => (mode === 'month' ? getMonthCalendarDates(selectedDate) : getWeekDates(selectedDate)),
    [mode, selectedDate]
  );

  const daySummaries = useMemo(() => {
    return visibleDates.map((date) => {
      const dayAppointments = appointmentsWithDetails.filter((a) => a.appointment_date === date);
      const activeAppointments = dayAppointments.filter((a) => !['canceled', 'no_show'].includes(a.status));
      const dayBlocks = blockedSlots.filter((b) => b.block_date === date);
      const revenue = activeAppointments.reduce((sum, a) => sum + Number(a.price || 0), 0);
      return { date, appointments: dayAppointments, blocks: dayBlocks, revenue, activeCount: activeAppointments.length };
    });
  }, [appointmentsWithDetails, blockedSlots, visibleDates]);

  const selectedDaySummary = daySummaries.find((d) => d.date === selectedDate);

  const moveCalendar = (direction: -1 | 1) => {
    const nextDate = mode === 'month'
      ? new Date(selectedDate.slice(0, 7) + '-01')
      : new Date(selectedDate);

    if (mode === 'month') {
      nextDate.setMonth(nextDate.getMonth() + direction);
    } else {
      nextDate.setDate(nextDate.getDate() + direction * 7);
    }

    const newDate = nextDate.toISOString().slice(0, 10);
    setSelectedDate(newDate);
    setSearchParams({ fecha: newDate }, { replace: true });
  };

  const handleBlockSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !settings) return;

    try {
      const supabaseModule = await import('@/integrations/supabase/client');
      const { getSupabase } = supabaseModule;

      const { error } = await getSupabase().from('blocked_slots').insert({
        user_id: user.id,
        block_date: blockForm.date,
        start_time: blockForm.startTime,
        end_time: blockForm.endTime,
        reason: blockForm.reason.trim() || null
      });

      if (error) throw error;

      setShowBlockForm(false);
      setBlockForm({ ...blockForm, reason: '' });
      void blockedSlotsQuery.refetch();
    } catch {
      // Error handled by query
    }
  };

  if (loading || !settings) {
    return (
      <div className="h-96 flex items-center justify-center" aria-busy="true">
        <div className="w-12 h-12 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const selectedDayRevenue = selectedDaySummary?.revenue ?? 0;
  const selectedDayActiveCount = selectedDaySummary?.activeCount ?? 0;
  const selectedDayBlocks = selectedDaySummary?.blocks ?? [];

  return (
    <div className="space-y-4">
      {/* Header + navigation */}
      <section className="flex items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Calendario</p>
          <h2 className="text-xl font-bold tracking-tight">
            {mode === 'month' ? formatMonthTitle(selectedDate) : formatWeekRange(selectedDate)}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => { setSelectedDate(e.target.value); setSearchParams({ fecha: e.target.value }, { replace: true }); }}
            className="px-3 py-2 rounded-xl border border-[var(--border)] text-sm"
            aria-label="Seleccionar fecha"
          />
          <Button variant="ghost" size="sm" onClick={() => { setSelectedDate(todayISO()); setSearchParams({ fecha: todayISO() }, { replace: true }); }}>Hoy</Button>
          <div className="flex border rounded-xl overflow-hidden bg-[var(--surface-soft)]">
            <Button
              variant={mode === 'week' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setMode('week')}
              className="rounded-none border-r border-[var(--border)]"
            >
              Semana
            </Button>
            <Button
              variant={mode === 'month' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setMode('month')}
              className="rounded-none"
            >
              Mes
            </Button>
          </div>
        </div>
      </section>

      {/* Navigation arrows */}
      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" size="sm" onClick={() => moveCalendar(-1)}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </Button>
        <div className="flex-1" />
        <Button variant="outline" size="sm" onClick={() => moveCalendar(1)}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        </Button>
      </div>

      {/* Calendar grid */}
      <section className="bg-white rounded-2xl border border-[var(--border)] overflow-hidden shadow-[var(--shadow-card)]">
        {/* Weekday headers */}
        <div className="grid grid-cols-7 border-b border-[var(--border)] bg-[var(--surface-soft)]">
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, i) => (
            <div key={i} className="py-2 text-center text-[11px] font-bold uppercase text-[var(--text-muted)]">{day}</div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7">
          {visibleDates.map((date) => {
            const summary = daySummaries.find((d) => d.date === date);
            const isSelected = date === selectedDate;
            const isToday = date === todayISO();
            const inCurrentMonth = isSameMonth(date, selectedDate);
            const activeCount = summary?.activeCount ?? 0;
            const dayBlocks = summary?.blocks ?? [];

            return (
              <button
                key={date}
                onClick={() => { setSelectedDate(date); setSearchParams({ fecha: date }, { replace: true }); }}
                className={`relative min-h-[80px] p-1.5 flex flex-col items-start justify-start gap-1 border border-[var(--border)] transition-colors ${
                  isSelected
                    ? 'bg-[var(--surface-soft)] border-[var(--primary)] z-10'
                    : !inCurrentMonth
                      ? 'opacity-40 bg-white/50'
                      : activeCount > 0
                        ? 'bg-[var(--primary-soft)]'
                        : 'bg-white hover:bg-[var(--surface-soft)]'
                }`}
                aria-label={`${formatDateLong(date)}: ${activeCount} ${activeCount === 1 ? 'cita' : 'citas'}${dayBlocks.length ? ', bloqueado' : ''}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[10px] font-bold uppercase text-[var(--text-muted)]">{formatShortWeekDayUpper(date)}</span>
                  <strong className={isToday ? 'text-[var(--primary)]' : 'text-[var(--text)]'}>{getDayNumber(date)}</strong>
                </div>

                {activeCount > 0 && (
                  <span className="text-[10px] font-bold text-[var(--primary-dark)]">{activeCount}c</span>
                )}

                {dayBlocks.length > 0 && (
                  <span className="text-[9px] font-bold text-[var(--danger-text)] bg-[var(--danger-bg)] px-1 rounded">
                    {dayBlocks.length}b
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected day panel */}
      <section className="bg-white rounded-2xl border border-[var(--border)] p-4 shadow-[var(--shadow-card)]">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="eyebrow">Día seleccionado</p>
            <h3 className="text-lg font-bold">{formatDateLong(selectedDate)}</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-sm font-bold text-[var(--primary-dark)] bg-[var(--surface-soft)] px-3 py-1 rounded-full">
              {selectedDayActiveCount} {selectedDayActiveCount === 1 ? 'cita' : 'citas'}
            </span>
            {selectedDayRevenue > 0 && (
              <span className="text-sm font-bold text-[var(--success-text)] bg-[var(--success-bg)] px-3 py-1 rounded-full">
                {formatMoney(selectedDayRevenue, settings.currency)}
              </span>
            )}
            <Button size="sm" onClick={() => navigate(`/citas?nueva=1&fecha=${selectedDate}`)}>Nueva</Button>
          </div>
        </div>

        {selectedDayBlocks.length > 0 && (
          <div className="mb-3 space-y-1">
            {selectedDayBlocks.map((block) => (
              <span key={block.id} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--danger-text)] bg-[var(--danger-bg)] px-2 py-1 rounded-full">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                Bloqueado {formatTimeRange12h(block.start_time, block.end_time)}{block.reason ? ` · ${block.reason}` : ''}
              </span>
            ))}
          </div>
        )}

        {selectedDaySummary?.appointments.length === 0 && (
          <EmptyState
            title="Sin citas"
            message="Este día no tiene citas agendadas."
            action={<Button onClick={() => navigate(`/citas?nueva=1&fecha=${selectedDate}`)}>Agendar</Button>}
          />
        )}

        {selectedDaySummary?.appointments.length && (
          <div className="space-y-3">
            {selectedDaySummary.appointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                currency={settings.currency}
              />
            ))}
          </div>
        )}

        {/* Block form */}
        <div className="mt-4 pt-4 border-t border-[var(--border)]">
          {showBlockForm ? (
            <form onSubmit={handleBlockSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input label="Fecha" type="date" value={blockForm.date} onChange={(e) => setBlockForm({ ...blockForm, date: e.target.value })} />
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">Desde</label>
                  <TimeSelect stepMinutes={settings.slot_minutes} value={blockForm.startTime} onChange={(v) => setBlockForm({ ...blockForm, startTime: v })} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">Hasta</label>
                  <TimeSelect stepMinutes={settings.slot_minutes} value={blockForm.endTime} onChange={(v) => setBlockForm({ ...blockForm, endTime: v })} />
                </div>
                <Input label="Motivo (opcional)" value={blockForm.reason} onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })} placeholder="Ej. Almuerzo" className="col-span-2" />
              </div>
              <div className="flex gap-2">
                <Button type="submit" fullWidth>Bloquear horario</Button>
                <Button variant="ghost" type="button" onClick={() => setShowBlockForm(false)} fullWidth>Cancelar</Button>
              </div>
            </form>
          ) : (
            <Button variant="outline" onClick={() => { setBlockForm({ ...blockForm, date: selectedDate }); setShowBlockForm(true); }} fullWidth>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77-1.333.192 3 1.732 3z" /></svg>
              Bloquear horario
            </Button>
          )}
        </div>
      </section>
    </div>
  );
};