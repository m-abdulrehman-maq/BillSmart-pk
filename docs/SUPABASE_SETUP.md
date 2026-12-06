# Supabase setup (REAL mode)

Mock mode stays the default (`NEXT_PUBLIC_USE_MOCK` unset or `true`). This guide
turns on Supabase Auth + Postgres for the web app.

## Schema note (appliances)

`packages/shared` `Appliance` has **`meterId`** and **`wattage`**. Migration
`0001_init.sql` originally had appliances only on `household_id` with column
`watts`.

**Fix applied in the repo:**

- `0001_init.sql` now includes required `meter_id` (and keeps `watts` → mapped to
  `wattage` in the client; snake_case stays in SQL).
- If you already ran the old `0001`, run **`0002_appliances_meter_id.sql`** in
  the SQL Editor to add `meter_id` and refresh RLS.

Do **not** change the TypeScript types to match the old SQL.

## 1. Project and keys

1. Create a project at [supabase.com](https://supabase.com).
2. **Project Settings → API**:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - **Publishable** key (`sb_publishable_…`) → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Never put the **service_role** / secret key in `apps/web`.

## 2. Database

In **SQL Editor**:

1. Run `supabase/migrations/0001_init.sql` (if not already applied).
2. If appliances already existed without `meter_id`, run
   `supabase/migrations/0002_appliances_meter_id.sql`.
3. (Optional) After creating a demo Auth user and signing in once, run
   `supabase/seed.sql` (edit `demo_email` first) to load PRECON House42 readings.

## 3. Auth settings

**Authentication → Providers → Email**: enabled.

For local testing you can disable **Confirm email** so register signs in
immediately. Keep Site URL = `http://localhost:3000` and add redirect
`http://localhost:3000/login` for password recovery.

## 4. Web env

```powershell
copy apps\web\.env.example apps\web\.env.local
```

Put in `.env.local`:

```env
NEXT_PUBLIC_USE_MOCK=false
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
NEXT_PUBLIC_FORECAST_API_URL=http://127.0.0.1:8000
```

Restart `npm run dev`.

## 5. What the app does on first login

When `NEXT_PUBLIC_USE_MOCK=false`, register/sign-in via Supabase Auth, then
`ensureHouseholdAndMeter()` creates:

- one `households` row for `auth.uid()`
- one `meters` row with **target_units = 200** if none exist

## Manual test checklist

| # | Check |
| --- | --- |
| 1 | Mock still works with `NEXT_PUBLIC_USE_MOCK=true` (or unset) and demo login. |
| 2 | REAL: register a new email → lands on dashboard with one empty meter. |
| 3 | Login with that account works after logout. |
| 4 | Add an appliance and a reading → refresh → data still there. |
| 5 | Second account cannot see the first account’s meters/readings (RLS). |
| 6 | Overview forecast badge still works (API up or offline fallback). |
| 7 | Forgot password sends a Supabase reset (when email confirm/SMTP configured). |
| 8 | Log out clears access to `/dashboard` (redirect to `/login`). |

## Forecast service (unchanged)

Optional terminal:

```powershell
cd services\api
.\.venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

The web app keeps calling `forecast-client.ts` with local fallback.
