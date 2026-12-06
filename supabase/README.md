# supabase

Postgres schema and optional seed for BillSmart.

## Migrations

| File | Purpose |
| --- | --- |
| `migrations/0001_init.sql` | households, meters, appliances (`meter_id`), readings, RLS |
| `migrations/0002_appliances_meter_id.sql` | Add `meter_id` if you ran an older 0001 without it |

Run in the Supabase **SQL Editor** (or via the Supabase CLI if you use it).

## Seed

`seed.sql` — optional PRECON House42 readings for a demo Auth user’s meter.
Edit `demo_email` inside the script first. See `docs/SUPABASE_SETUP.md`.

## Credentials

Never commit `.env` / service_role keys. Web app uses only
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable).
