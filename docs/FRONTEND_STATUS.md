# Frontend status (inspected 2026-11-01)

Inspection of `apps/web`, `packages/shared` (declared in workspaces but missing on disk), `docs/`, and existing routes/components. Backend (`services/`, `supabase/`) is out of scope for this list except where the UI must plug into it.

## DONE

- Next.js App Router shell with TypeScript, Tailwind CSS v4, `@/*` alias, and npm workspaces.
- Public pages: welcome (`/`), login, register, forgot-password — layout, validation, and honest “auth not connected” copy.
- Dashboard chrome: `AppShell`, desktop sidebar, mobile drawer, shared `navItems`.
- UI primitives: `Card`, `StatCard`, `Badge`, `ProgressBar`, `EmptyState`, `PageHeader`, `DemoBadge`, `Button`, form fields, inline icons.
- Overview route (`/dashboard`) built from demo data via `buildOverviewModel` + shared calc helpers (when `@billsmart/shared` is present) and a CSS bar chart (`ConsumptionBars`).
- Placeholder routes for meters, readings, appliances, plan, history, estimate, alerts, settings.
- `.env.example` with Supabase/API **names only** (no secrets).

## PARTIAL

- **Auth UI** — forms and client validation exist; no session, no sign-out, no protected routes.
- **Overview dashboard** — single hardcoded demo meter; no meter switcher, no Safe/Warning/Over-target status, no actual-vs-forecast series, no live readings.
- **Demo data** — 15 days / one meter / target 260. Needs two meters, ~60 days, default 200-unit target, and a visible demo badge in mock mode.
- **Settings** — static Pakistan/PKR notes only (no target, tariff, theme, demo reset).
- **Shared package** — imported and described in docs, but `packages/shared` was missing from the tree and must be restored (types + calc), not redesigned.
- **Charts** — daily bars only; readings history and forecast comparison still missing.
- **Navigation** — no load-shedding item; no logout control.

## MISSING

- Typed API/data-access layer with **MOCK** (default) and **REAL** modes (`NEXT_PUBLIC_USE_MOCK`).
- Seeded mock store (2 meters, ~60 daily readings, 6–8 appliances, tariff, alerts, load-shedding, protected-status history) plus Load/Reset demo.
- Meter CRUD (name, reading day, unit target default 200).
- Daily reading form with validation (no decrease, no future date), history table, line/bar chart.
- Per-meter dashboard: used / remaining / days left / daily budget / progress / month-end forecast / risk / actual vs forecast.
- Appliance CRUD (wattage, priority, hours/day) and planner (essentials first, recommended flexible hours, shown calculation).
- Bill estimator (per-meter + combined) from an **editable** placeholder tariff (slabs, FPA, GST, fixed charges) with NEPRA/DISCO verify note; protected-status history view.
- In-app notification center (predicted overrun, reading date in 5 days), read/unread, push hook (no real push).
- Manual load-shedding schedule entry and display.
- Theme (light/dark), loading / empty / error states on every screen, inline form validation throughout.
- `docs/DEMO.md` and an up-to-date root `README.md`.
