# supabase (reserved)

Reserved for the BillSmart Supabase backend configuration and database
migrations, to be implemented in a later milestone.

- `migrations/` — SQL migrations for the database schema (meters, readings,
  appliances, cycles, reminders). Empty for now.

## Not yet done

No Supabase project, schema, or credentials exist in this milestone. The app
runs fully offline on demo data and **does not require a Supabase account** to
start. Real credentials must never be committed — use environment files
(`apps/web/.env.local`, `services/api/.env`) based on the provided
`.env.example` templates.
