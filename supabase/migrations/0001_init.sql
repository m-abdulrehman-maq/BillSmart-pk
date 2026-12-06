-- BillSmart initial schema. Run in Supabase: SQL Editor -> New query -> paste -> Run.
-- Matches Meter and MeterReading in packages/shared/src/types.ts. Appliances: check against the Appliance type.

create table public.households (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now()
);

create table public.meters (
  id                uuid primary key default gen_random_uuid(),
  household_id      uuid not null references public.households (id) on delete cascade,
  name              text not null check (char_length(name) between 1 and 80),
  connection_type   text not null default 'domestic' check (connection_type in ('domestic', 'commercial')),
  billing_cycle_day integer not null default 1 check (billing_cycle_day between 1 and 28),
  baseline_units    numeric not null default 0 check (baseline_units >= 0),
  target_units      numeric not null default 200 check (target_units > 0 and target_units <= 5000),
  created_at        timestamptz not null default now()
);

-- Appliances are per meter (matches Appliance.meterId). Column `watts` maps to
-- Appliance.wattage in the web client; snake_case stays in SQL.
create table public.appliances (
  id            uuid primary key default gen_random_uuid(),
  household_id  uuid not null references public.households (id) on delete cascade,
  meter_id      uuid not null references public.meters (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 60),
  category      text not null default 'flexible' check (category in ('essential', 'flexible')),
  watts         numeric not null check (watts > 0 and watts <= 20000),
  hours_per_day numeric not null check (hours_per_day >= 0 and hours_per_day <= 24),
  quantity      integer not null default 1 check (quantity between 1 and 50)
);

-- One row per dial reading: cumulative units shown on the meter (MeterReading.cumulativeUnits).
-- Daily use is the difference between consecutive readings.
create table public.readings (
  id               uuid primary key default gen_random_uuid(),
  meter_id         uuid not null references public.meters (id) on delete cascade,
  date             date not null,
  cumulative_units numeric not null check (cumulative_units >= 0),
  created_at       timestamptz not null default now(),
  unique (meter_id, date)
);

create index on public.meters (household_id);
create index on public.appliances (household_id);
create index on public.appliances (meter_id);
create index on public.readings (meter_id, date);

-- Row level security: every user sees and changes only their own rows.
alter table public.households enable row level security;
alter table public.meters     enable row level security;
alter table public.appliances enable row level security;
alter table public.readings   enable row level security;

create policy "own households" on public.households
  for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "own meters" on public.meters
  for all to authenticated
  using (exists (select 1 from public.households h where h.id = meters.household_id and h.owner_id = auth.uid()))
  with check (exists (select 1 from public.households h where h.id = meters.household_id and h.owner_id = auth.uid()));

create policy "own appliances" on public.appliances
  for all to authenticated
  using (exists (select 1 from public.households h where h.id = appliances.household_id and h.owner_id = auth.uid()))
  with check (exists (select 1 from public.households h where h.id = appliances.household_id and h.owner_id = auth.uid()));

create policy "own readings" on public.readings
  for all to authenticated
  using (exists (select 1 from public.meters m join public.households h on h.id = m.household_id
                 where m.id = readings.meter_id and h.owner_id = auth.uid()))
  with check (exists (select 1 from public.meters m join public.households h on h.id = m.household_id
                      where m.id = readings.meter_id and h.owner_id = auth.uid()));
