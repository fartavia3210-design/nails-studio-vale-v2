-- Agenda Manicurismo PWA
-- Ejecutar completo en Supabase SQL Editor.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.business_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  business_name text not null default 'Mi Studio de Uñas',
  owner_name text not null default 'Manicurista',
  currency text not null default 'CRC',
  work_start time not null default '08:00',
  work_end time not null default '18:00',
  slot_minutes integer not null default 30 check (slot_minutes in (15, 30, 60)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_settings_hours_ck check (work_start < work_end)
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  instagram text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  duration_minutes integer not null default 60 check (duration_minutes between 15 and 480),
  price numeric(12, 2) not null default 0 check (price >= 0),
  color text not null default '#f08aa7',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete restrict,
  service_id uuid references public.services(id) on delete set null,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'scheduled' check (status in ('scheduled', 'confirmed', 'completed', 'canceled', 'no_show')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'deposit_paid', 'paid')),
  price numeric(12, 2) not null default 0 check (price >= 0),
  deposit numeric(12, 2) not null default 0 check (deposit >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_time_ck check (start_time < end_time)
);

create table if not exists public.blocked_slots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  block_date date not null,
  start_time time not null,
  end_time time not null,
  reason text,
  created_at timestamptz not null default now(),
  constraint blocked_slots_time_ck check (start_time < end_time)
);

create index if not exists clients_user_name_i on public.clients(user_id, lower(full_name));
create index if not exists services_user_active_i on public.services(user_id, active);
create index if not exists appointments_user_date_i on public.appointments(user_id, appointment_date, start_time);
create index if not exists blocks_user_date_i on public.blocked_slots(user_id, block_date, start_time);

drop trigger if exists business_settings_updated_at_trg on public.business_settings;
drop trigger if exists clients_updated_at_trg on public.clients;
drop trigger if exists services_updated_at_trg on public.services;
drop trigger if exists appointments_updated_at_trg on public.appointments;

create trigger business_settings_updated_at_trg
before update on public.business_settings
for each row execute function public.set_updated_at();

create trigger clients_updated_at_trg
before update on public.clients
for each row execute function public.set_updated_at();

create trigger services_updated_at_trg
before update on public.services
for each row execute function public.set_updated_at();

create trigger appointments_updated_at_trg
before update on public.appointments
for each row execute function public.set_updated_at();

alter table public.business_settings enable row level security;
alter table public.clients enable row level security;
alter table public.services enable row level security;
alter table public.appointments enable row level security;
alter table public.blocked_slots enable row level security;

drop policy if exists business_settings_select_own on public.business_settings;
drop policy if exists business_settings_insert_own on public.business_settings;
drop policy if exists business_settings_update_own on public.business_settings;
drop policy if exists business_settings_delete_own on public.business_settings;

create policy business_settings_select_own on public.business_settings
for select using (auth.uid() = user_id);

create policy business_settings_insert_own on public.business_settings
for insert with check (auth.uid() = user_id);

create policy business_settings_update_own on public.business_settings
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy business_settings_delete_own on public.business_settings
for delete using (auth.uid() = user_id);

drop policy if exists clients_select_own on public.clients;
drop policy if exists clients_insert_own on public.clients;
drop policy if exists clients_update_own on public.clients;
drop policy if exists clients_delete_own on public.clients;

create policy clients_select_own on public.clients
for select using (auth.uid() = user_id);

create policy clients_insert_own on public.clients
for insert with check (auth.uid() = user_id);

create policy clients_update_own on public.clients
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy clients_delete_own on public.clients
for delete using (auth.uid() = user_id);

drop policy if exists services_select_own on public.services;
drop policy if exists services_insert_own on public.services;
drop policy if exists services_update_own on public.services;
drop policy if exists services_delete_own on public.services;

create policy services_select_own on public.services
for select using (auth.uid() = user_id);

create policy services_insert_own on public.services
for insert with check (auth.uid() = user_id);

create policy services_update_own on public.services
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy services_delete_own on public.services
for delete using (auth.uid() = user_id);

drop policy if exists appointments_select_own on public.appointments;
drop policy if exists appointments_insert_own on public.appointments;
drop policy if exists appointments_update_own on public.appointments;
drop policy if exists appointments_delete_own on public.appointments;

create policy appointments_select_own on public.appointments
for select using (auth.uid() = user_id);

create policy appointments_insert_own on public.appointments
for insert with check (auth.uid() = user_id);

create policy appointments_update_own on public.appointments
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy appointments_delete_own on public.appointments
for delete using (auth.uid() = user_id);

drop policy if exists blocks_select_own on public.blocked_slots;
drop policy if exists blocks_insert_own on public.blocked_slots;
drop policy if exists blocks_update_own on public.blocked_slots;
drop policy if exists blocks_delete_own on public.blocked_slots;

create policy blocks_select_own on public.blocked_slots
for select using (auth.uid() = user_id);

create policy blocks_insert_own on public.blocked_slots
for insert with check (auth.uid() = user_id);

create policy blocks_update_own on public.blocked_slots
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy blocks_delete_own on public.blocked_slots
for delete using (auth.uid() = user_id);
