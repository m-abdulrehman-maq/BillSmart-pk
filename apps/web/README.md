# @billsmart/web

The BillSmart website — a [Next.js](https://nextjs.org) App Router app
(TypeScript + Tailwind CSS v4), using the shared domain model from
`@billsmart/shared`.

## Run

From the **repository root** (dependencies are installed once for the whole
workspace):

```bash
npm install
npm run dev
```

Then open http://localhost:3000. You can also run it from this folder with
`npm run dev`.

## Scripts

- `npm run dev` — start the dev server (http://localhost:3000)
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript, no emit

## Structure

- `src/app` — routes (App Router). Pages stay thin; logic lives in `features`.
- `src/components/layout` — app shell, sidebar, mobile drawer, brand.
- `src/components/ui` — reusable presentational primitives.
- `src/features/<name>` — feature logic and components (e.g. `overview`).
- `src/config` — site metadata and navigation (single source of truth).
- `src/lib` — small helpers (formatting, class names).

## Environment

Copy `.env.example` to `.env.local` for later milestones. This milestone needs
no environment variables and no external services — it runs on demo data.
