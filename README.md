# BillSmart

Household electricity consumption planner for Pakistan. Helps a household stay
under a configurable monthly unit target (default **200 units per meter**) by
logging readings, planning appliance hours, estimating a bill from **placeholder**
tariff slabs, and raising in-app alerts.

University AI course project: “AI Based Household Electricity Consumption
Management.” Forecasting currently uses a labelled **7-day moving average
fallback** until a model endpoint is plugged in.

## Setup

Requires **Node.js 20.9+** (see `.nvmrc` for Node 22).

```powershell
cd C:\Users\User\Downloads\BillSmart\BillSmart
npm install
```

Copy environment names only (no secrets):

```powershell
copy apps\web\.env.example apps\web\.env.local
```

Leave `NEXT_PUBLIC_USE_MOCK` unset or `true` so the app runs with seeded demo
data and no backend.

## Run

```powershell
npm run dev
```

Open http://localhost:3000

| Command | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server (`apps/web`) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint for the web app |
| `npm run typecheck` | TypeScript across workspaces |

Demo login (mock mode): **demo@billsmart.pk** / **demo1234**

A 5-minute walkthrough is in [`docs/DEMO.md`](docs/DEMO.md). Frontend gap list:
[`docs/FRONTEND_STATUS.md`](docs/FRONTEND_STATUS.md).

## Environment variables

Defined in `apps/web/.env.example` (names only):

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_USE_MOCK` | `true` / unset = local demo data. `false` = REAL (Supabase REST). |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (REAL mode). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (REAL mode). |
| `NEXT_PUBLIC_API_BASE_URL` | Reserved for the FastAPI calc service. |

Never commit `.env` or `.env.local`.

## Project structure

```
apps/web          Next.js App Router (TypeScript, Tailwind CSS v4)
apps/mobile       Reserved (Expo)
packages/shared   Types, Zod schemas, pure calc / tariff helpers
services/api      Reserved (FastAPI)
supabase/         Reserved (migrations)
docs/             Requirements, architecture, progress, demo script
```

Data access lives in `apps/web/src/lib/data/`. All screens call the same typed
`api` object. In MOCK mode a **Demo data** badge is shown; numbers are never
labelled as ML output.

## What is still mocked

- Authentication (local users + session cookie; not Supabase Auth until REAL + keys).
- Persistence (browser `localStorage`).
- Forecast (7-day moving average, clearly labelled).
- Tariff figures (editable placeholders — verify with NEPRA/DISCO).
- Load-shedding (manual entry, no DISCO feed).
- Push notifications (permission hook only).
