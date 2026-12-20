create or replace function public.check_reading_order()
returns trigger
language plpgsql
as $$
declare
  prev_units numeric;
  prev_date  date;
  next_units numeric;
  next_date  date;
begin
  select cumulative_units, date into prev_units, prev_date
  from public.readings
  where meter_id = new.meter_id and date < new.date and id <> new.id
  order by date desc limit 1;

  select cumulative_units, date into next_units, next_date
  from public.readings
  where meter_id = new.meter_id and date > new.date and id <> new.id
  order by date asc limit 1;

  if prev_units is not null and new.cumulative_units < prev_units then
    raise exception 'Reading must be at least % (the reading on %).', prev_units, prev_date
      using errcode = '23514';
  end if;

  if next_units is not null and new.cumulative_units > next_units then
    raise exception 'Reading must be at most % (the reading on %).', next_units, next_date
      using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger readings_order_check
before insert or update on public.readings
for each row execute function public.check_reading_order();