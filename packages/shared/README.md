# @billsmart/shared

Shared TypeScript domain types, [Zod](https://zod.dev) validation schemas, and
pure calculation helpers used by the BillSmart web app (and the Expo mobile app
later). This keeps a single source of truth for the data model and for simple
client-side estimates.

## Contents

- `src/types.ts` — domain types: `Meter`, `MeterReading`, `Appliance`,
  `DailyConsumption`, `CyclePlan`.
- `src/schemas.ts` — Zod schemas mirroring the types, plus input schemas for
  creating records.
- `src/calc.ts` — framework-agnostic estimate helpers (appliance units/day,
  consumption from cumulative readings, remaining allowance, projections).
- `src/index.ts` — public entry point.

## Usage

The package is consumed as workspace source and transpiled by the app that
imports it (Next.js `transpilePackages`). No build step is required here.

```ts
import { applianceDailyUnits, meterSchema } from "@billsmart/shared";
```

## Important

The helpers in `calc.ts` are **simple planning estimates**, not official
billing. Trusted tariff calculations and forecasting will live in the FastAPI
service (`services/api`) and are **not implemented yet**.
