-- Optional: load PRECON House42 daily units onto a demo user's main meter.
-- 1) In Supabase Auth, create a user (e.g. demo-supabase@billsmart.pk).
-- 2) Sign in once in the app (creates household + meter), OR leave that to this script.
-- 3) Set demo_email below, then run this in the SQL Editor.
--
-- Source: docs/sample_home_precon_house42.json (dates shifted so the last day is yesterday).

do $$
declare
  demo_email text := 'demo-supabase@billsmart.pk';
  uid uuid;
  hid uuid;
  mid uuid;
  daily numeric[] := array[
    5.08, 5.9, 5.83, 6.37, 7.21, 4.43, 3.93, 4.72, 6.08, 9.75,
    7.32, 8.86, 8.19, 6.8, 5.05, 6.18, 5.84, 8.79, 11.43, 15.5,
    6.49, 6.14, 5.76, 11.51, 7.96, 12.03, 13.2, 11.37, 6.56, 5.93,
    7.94, 8.28, 5.97, 6.57, 8.38, 6.23, 7.03, 7.2, 6.99, 7.03,
    7.59, 7.02, 6.91, 7.33, 7.6
  ];
  n int := 45;
  cum numeric := 48210;
  i int;
  d date;
  yesterday date := current_date - 1;
begin
  select id into uid from auth.users where lower(email) = lower(demo_email);
  if uid is null then
    raise exception 'No auth.users row for %. Create the user in Auth, then re-run.', demo_email;
  end if;

  select id into hid from public.households where owner_id = uid order by created_at limit 1;
  if hid is null then
    insert into public.households (owner_id, name)
    values (uid, 'PRECON sample household')
    returning id into hid;
  end if;

  select id into mid from public.meters where household_id = hid order by created_at limit 1;
  if mid is null then
    insert into public.meters (
      household_id, name, connection_type, billing_cycle_day, baseline_units, target_units
    ) values (
      hid, 'Main meter', 'domestic', 1, 200, 200
    ) returning id into mid;
  end if;

  delete from public.readings where meter_id = mid;

  -- Baseline dial reading the day before the first PRECON day.
  d := yesterday - (n - 1) - 1;
  insert into public.readings (meter_id, date, cumulative_units)
  values (mid, d, cum);

  for i in 1..n loop
    d := yesterday - (n - i);
    cum := round((cum + daily[i])::numeric, 2);
    insert into public.readings (meter_id, date, cumulative_units)
    values (mid, d, cum);
  end loop;

  raise notice 'Seeded % PRECON days on meter % for %', n, mid, demo_email;
end $$;
