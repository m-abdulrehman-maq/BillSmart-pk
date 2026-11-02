# BillSmart — Architecture

## Overview

BillSmart is a monorepo containing a web app, a (reserved) mobile app, a
(reserved) Python calculation service, and a shared TypeScript package, all
intended to share a Supabase backend.

```
                 ┌─────────────────────────┐
                 │   Supabase (reserved)    │
                 │  Postgres · Auth · APIs  │
                 └────────────┬────────────-┘
                              │
          ┌───────────────────┼────────────────────┐
          │                   │                     │
   ┌──────┴──────┐     ┌──────┴──────┐      ┌───────┴────────┐
   │  apps/web   │     │ apps/mobile │      │  services/api  │
   │  Next.js    │     │ Expo (RN)   │      │  FastAPI       │
   │  (built)    │     │ (reserved)  │      │  (reserved)    │
   └──────┬──────┘     └──────┬──────┘      └───────┬────────┘
          │                   │                     │
          └─────────┬─────────┘                     │
                    │                               │
           ┌────────┴─────────┐                     │
           │ packages/shared  │◄────────────────────┘
           │ types · schemas  │   (contract shared; Python mirrors it)
           │ calc helpers     │
           └──────────────────┘
```

## Repository layout

| Path                   | Purpose                                             | Status       |
| ---------------------- | --------------------------------------------------- | ------------ |
| `apps/web`             | Next.js App Router web app                          | Built (shell)|
| `apps/mobile`          | Expo / React Native app                             | Reserved     |
| `services/api`         | FastAPI service for trusted calc + forecasting      | Reserved     |
| `packages/shared`      | Shared TS types, Zod schemas, pure calc helpers     | Built        |
| `supabase/migrations`  | Database migrations                                 | Reserved     |
| `docs`                 | Requirements, architecture, progress               | Built        |

## JavaScript workspaces

- Managed with **npm workspaces**. The root `package.json` lists `apps/web` and
  `packages/shared` as workspaces. `apps/mobile` is intentionally **not** a
  workspace yet (no `package.json`) so installs stay clean until Expo is added.
- `@billsmart/shared` is consumed as **TypeScript source** and transpiled by the
  app that imports it (Next.js `transpilePackages`). No build step for the
  shared package.
- Root scripts delegate to the web app: `npm run dev` / `build` / `start` /
  `lint`, plus `npm run typecheck` across workspaces.

## Python management (separate)

The FastAPI service manages its own dependencies with a virtual environment and
`requirements.txt`, **independent of npm**. It is never installed by
`npm install`.

## Web app design

- **App Router** with a `src` directory and the `@/*` path alias.
- **Thin pages**: route files under `src/app` compose components and call into
  `src/features/*`. Feature logic (demo data, view-model building) lives in
  `features`, not in page files.
- **Layout components** (`src/components/layout`): `AppShell` (responsive
  frame), `Sidebar` (desktop), a hamburger `AppShell` drawer (mobile), `Brand`,
  and `NavLinks` (navigation shared between desktop and mobile).
- **UI primitives** (`src/components/ui`): `Card`, `StatCard`, `Badge`,
  `ProgressBar`, `EmptyState`, `PageHeader`, `DemoBadge`.
- **Navigation** is defined once in `src/config/nav.ts` and consumed by both the
  sidebar and the mobile drawer.
- **Icons** are inline SVGs (`src/components/icons.tsx`) — no icon dependency.

## Data model (shared)

Defined in `packages/shared/src/types.ts` and validated by
`packages/shared/src/schemas.ts`:

- `Meter` — name, connection type, billing-cycle day, baseline, target.
- `MeterReading` — cumulative units on a date.
- `Appliance` — wattage, hours/day, quantity, essential/flexible category.
- `DailyConsumption`, `CyclePlan` — derived planning types.

`packages/shared/src/calc.ts` holds **pure, simple estimate helpers** used by the
UI. These are planning estimates only; **official tariff calculations and
forecasting are reserved for `services/api`** so trusted logic stays server-side.

## Theming

A restrained green/cream palette is defined as Tailwind v4 theme tokens in
`apps/web/src/app/globals.css` (`@theme`). System font stack (no network font
fetch) keeps the build fully offline. Focus-visible outlines and accessible
progress/nav semantics are built in.

## What is intentionally absent in this milestone

No authentication, no database, no API calls, no push notifications, no live
tariffs. The web shell runs entirely on demo data and requires no external
service.
