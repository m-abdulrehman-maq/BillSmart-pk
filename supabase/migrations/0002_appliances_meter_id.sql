-- Align appliances with packages/shared Appliance (meterId required).
-- App type: meterId, wattage, hoursPerDay, quantity, category.
-- DB keeps snake_case; watts maps to wattage in the web client (no app type change).
-- Run after 0001_init.sql if that migration was already applied.

alter table public.appliances
  add column if not exists meter_id uuid references public.meters (id) on delete cascade;

-- Prefer meter-scoped RLS in addition to household ownership.
drop policy if exists "own appliances" on public.appliances;

create policy "own appliances" on public.appliances
  for all to authenticated
  using (
    exists (
      select 1
      from public.households h
      where h.id = appliances.household_id
        and h.owner_id = auth.uid()
    )
    and (
      appliances.meter_id is null
      or exists (
        select 1
        from public.meters m
        join public.households h on h.id = m.household_id
        where m.id = appliances.meter_id
          and h.owner_id = auth.uid()
      )
    )
  )
  with check (
    exists (
      select 1
      from public.households h
      where h.id = appliances.household_id
        and h.owner_id = auth.uid()
    )
    and (
      appliances.meter_id is null
      or exists (
        select 1
        from public.meters m
        join public.households h on h.id = m.household_id
        where m.id = appliances.meter_id
          and h.owner_id = auth.uid()
      )
    )
  );

create index if not exists appliances_meter_id_idx on public.appliances (meter_id);
