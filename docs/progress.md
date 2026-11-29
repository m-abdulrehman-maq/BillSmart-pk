# BillSmart — Progress

**Milestone 1: Project foundation and a runnable web shell.** (done)
**Milestone 2: Public-facing auth pages (UI only).** (done)
**Forecast API wiring (web → FastAPI).** (done)
Last updated: 2026-11-29.

## Environment used

| Tool    | Version   |
| ------- | --------- |
| Node.js | 22.17.1   |
| npm     | 10.9.2    |
| Python  | 3.11.4    |
| Git     | 2.55.0    |

Dependency versions chosen (current stable, mutually compatible): Next.js
16.4.2, React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.3, Zod 4.6.7, ESLint
9.39 with eslint-config-next 16.4.2, `@types/node` 22.x.

> Note: TypeScript 7.x and `@types/node` 26.x exist but were deliberately **not**
> used — TS 5.9 + `@types/node` 22 are the battle-tested combination for this
> Next.js/React stack and match the Node 22 runtime.

## Completed

### Monorepo foundation

- npm workspaces at the root (`apps/web`, `packages/shared`). `apps/mobile` is
  intentionally not yet a workspace (README only) so installs stay clean.
- Root scripts: `dev`, `build`, `start`, `lint`, `typecheck`.
- `.gitignore`, root `README.md`, `.nvmrc` (Node 22), per-area READMEs.
- `.env.example` templates for `apps/web` and `services/api`. **No real
  credentials anywhere.** The app runs with no env vars and no external service.

### `packages/shared` (built)

- Domain types (`Meter`, `MeterReading`, `Appliance`, `DailyConsumption`,
  `CyclePlan`).
- Zod schemas mirroring the types, plus create-input schemas.
- Pure, dependency-free calculation helpers (appliance units/day, consumption
  from cumulative readings, remaining allowance, suggested pace, projection).
- Consumed by the web app as TypeScript source via Next.js `transpilePackages`.

### `apps/web` (built — shell)

- Next.js App Router, TypeScript, Tailwind CSS v4, `src` directory, `@/*` alias.
- Responsive **AppShell**: fixed desktop sidebar + hamburger mobile drawer with
  overlay and scroll-lock. Navigation defined once in `src/config/nav.ts` and
  shared by both.
- Reusable UI primitives: `Card`, `StatCard`, `Badge`, `ProgressBar`,
  `EmptyState`, `PageHeader`, `DemoBadge`. Inline SVG icon set (no icon dep).
- Restrained green/cream theme via Tailwind v4 `@theme` tokens; system font
  stack (no network font fetch, so builds work fully offline); accessible focus
  rings and progress/nav semantics.
- **Overview** dashboard built from clearly-labeled demo data: key stats, a
  daily-consumption bar chart, a cycle-allowance card, and an appliance
  breakdown — all computed with the shared helpers. Marked "DEMO DATA".
- Routes present and navigable: `/` (overview), `/meters`, `/readings`,
  `/appliances`, `/plan`, `/history`, `/estimate`, `/alerts`, `/settings`.
  Non-overview routes show clearly-labeled, honest empty states.
- Feature logic (demo data, view-model building) lives under
  `src/features/overview`, separate from the thin page files.

### Reserved for later milestones

- `apps/mobile` — Expo / React Native (README only).
- `services/api` — Python FastAPI (README, placeholder `requirements.txt`,
  `.env.example`). Python deps kept separate from npm.
- `supabase/migrations` — empty, reserved.

## Checks run

| Check                         | Command             | Result                           |
| ----------------------------- | ------------------- | -------------------------------- |
| Install (workspaces)          | `npm install`       | ✅ 366 packages, exit 0          |
| TypeScript (web + shared)     | `npm run typecheck` | ✅ No errors                     |
| Lint (web)                    | `npm run lint`      | ✅ No errors/warnings            |
| Production build (web)        | `npm run build`     | ✅ All 10 routes prerendered     |
| Routes + nav (dev server)     | browser pane        | ✅ Verified (see below)          |

**Browser verification (manual, via the in-app browser):**

- Overview renders correct, coherent demo figures: used 139 units over 14 days,
  121 remaining to target 260, next reading 6 Nov (17 days away), suggested pace
  7.1 units/day, projected 307.8 units (correctly flagged as over target).
- Clicking a nav item routes correctly, updates the page title, and sets the
  active highlight (`aria-current="page"`).
- Empty-state routes render their labeled placeholders.
- Mobile viewport (375×812): top bar + hamburger open/close the drawer; layout
  stacks cleanly.

### Known advisory (not fixed, by design)

`npm audit` reports 5 high-severity advisories, all from `braces` pulled in
**only** through the ESLint toolchain
(`eslint-config-next → @next/eslint-plugin-next → fast-glob → micromatch →
braces`). This is a **lint-time dev dependency** — never bundled into the app or
shipped to the browser. The only offered fix (`npm audit fix --force`)
downgrades `eslint-config-next` to v14, which would break the Next 16 stack, so
it was intentionally **not** applied. Revisit when the upstream toolchain ships
a patched `braces`.

### Not performed

- No automated tests yet (none written this milestone).
- No deployment or publishing.
- No backend, auth, database, live tariffs, push notifications, or forecasting
  (all out of scope for this milestone).

## Milestone 2 — Public-facing auth pages (UI only)

Date: 2026-10-22. Scope was strictly the four public pages and the routing
change to keep them separate from the dashboard. **No** Supabase, auth APIs,
dashboard features or mobile code were added.

### Routing change

- Introduced Next.js route groups so public pages never render the dashboard
  chrome:
  - `src/app/(public)/` — welcome, login, register, forgot-password. No sidebar.
  - `src/app/(dashboard)/` — the existing dashboard, now under its own layout
    that applies `AppShell` (sidebar/drawer).
- The overview demo **moved from `/` to `/dashboard`**. The other dashboard
  routes keep their paths (`/meters`, `/readings`, …). The root layout no longer
  wraps everything in `AppShell`; the dashboard group layout does.
- `Overview` nav item now points to `/dashboard`; the brand in the dashboard
  links to `/dashboard`.

### Pages built

- **Welcome — `/`**: "Electricity Manager" heading, subtitle, an **original
  inline-SVG** illustration (`HouseIllustration`, stored locally — no remote
  image, nothing cropped from a screenshot), two feature rows, and a "Get
  started" button to `/login`. BillSmart identity kept via the wordmark.
- **Sign in — `/login`**: lightning icon, "Welcome back", email + password with
  icons, password visibility toggle, "Forgot password?" → `/forgot-password`,
  "Sign in", an OR divider, and "Create account" → `/register`.
- **Create account — `/register`**: back link → `/login`, full name / email /
  password / confirm-password, **independent** password toggles, a required
  agreement checkbox. Terms of Service and Privacy Policy are shown as labels
  with a clear "pending" note — **no dead legal links, no invented policies**.
- **Forgot password — `/forgot-password`**: envelope icon, "Reset your
  password", email field, "Send reset link", an informational panel describing
  the intended reset flow, and "Back to sign in" → `/login`.

### Reusable components

- `components/auth/`: `AuthLayout`, `AuthHeader`, `BackLink`, `HouseIllustration`.
- `components/ui/`: `Button` + `ButtonLink`, `FieldShell`, `FormField`,
  `PasswordField`, `InfoPanel`.
- `features/auth/`: `validation.ts` (shared rules) and form components
  (`LoginForm`, `RegisterForm`, `ForgotPasswordForm`) — form logic kept out of
  the page files.
- Icons added to the existing inline icon set (mail, lock, eye/eyeOff, user,
  arrowLeft, chevronLeft, chartBar, info, check) — no new icon dependency.

### Behaviour & honesty

- Client-side validation: required fields, valid-email check, matching
  passwords, a **documented minimum password length of 8** (`PASSWORD_MIN_LENGTH`
  in `features/auth/validation.ts`, surfaced as field hint text), and required
  agreement. Errors render inline with `aria-invalid` / `role="alert"`.
- After a **valid** submit, each form shows an honest status: "Authentication
  will be connected in the next step." No form ever claims an account was
  created, a user signed in, or a reset email was sent. No fake delays or
  simulated success. Passwords are only held in transient React state and are
  never persisted or logged.
- Accessibility: labelled inputs, keyboard-operable toggles/links, visible
  focus rings (focus-within ring on fields), and inline errors wired via
  `aria-describedby`.

### Design

- Off-white (cream) background, deep-green buttons, muted supporting text,
  subtle input borders, rounded corners — reusing the existing theme tokens.
- Each reference panel treated as a separate mobile screen: full-width on
  mobile, a centred card panel on desktop. Public pages show **no** dashboard
  sidebar, demo stats or dashboard navigation.
- Reference example names/emails/passwords were **not** prefilled.

### Checks run (milestone 2)

| Check                     | Command             | Result                         |
| ------------------------- | ------------------- | ------------------------------ |
| TypeScript (web + shared) | `npm run typecheck` | ✅ exit 0, no errors           |
| Lint (web)                | `npm run lint`      | ✅ exit 0, clean               |
| Production build          | `npm run build`     | ✅ all 14 routes prerendered   |
| Routes / nav / validation | browser pane        | ✅ Verified (see below)        |

Browser verification (in-app browser, mobile 375px + desktop 1180px):

- All four public routes render and match the references; `/dashboard` still
  shows the sidebar and demo overview; public pages show no sidebar.
- Login: invalid-email and empty-password errors; password toggle flips the
  input type; valid submit shows the honest pending notice.
- Register: empty submit flags all required fields + agreement; short password
  and mismatch produce the right errors; valid submit (agreement checked) shows
  the honest notice.
- Forgot password: info panel present and states "No email is sent yet."

> Note on verification method: the emulated pane occasionally mis-targets
> pointer coordinates and React state updates are asynchronous, so submissions
> were triggered via the form's own submit and results read in a separate step.
> The app's real click handlers (button, toggle, links) are wired and work.

## Forecast API integration (2026-11-29)

- Env: `NEXT_PUBLIC_FORECAST_API_URL` (default `http://127.0.0.1:8000`) in
  `env.ts` + `apps/web/.env.example`.
- Typed client: `apps/web/src/lib/data/forecast-client.ts` (zod, 5s timeout,
  `ForecastApiError`). Live wrappers + offline fallback:
  `forecast-live.ts`.
- Shared response types/schemas for health, appliance estimate, daily forecast,
  month projection.
- Overview uses `/v1/month/projection` for month-end total, status, cross date,
  daily budget; chart uses `/v1/forecast/daily` when ≥14 days else appliance
  fill + “Needs 14 days of readings”.
- Estimate uses `/v1/estimate/appliances` for units; PKR still from shared
  tariff helpers. Alerts fire on projection `notice` / `over` / `already_over`.
- Offline badge: **Local estimate (forecast service offline)**. Online: **AI
  forecast** or **Appliance estimate** (stage A). Demo/mock mode unchanged;
  Supabase / `real-api` not modified.
- Manual checklist: [`docs/FORECAST_INTEGRATION.md`](FORECAST_INTEGRATION.md).

## Pending (next milestones)

1. Connect authentication (Supabase Auth or chosen provider); wire the four
   forms to real sign-in / sign-up / reset. Add a post-login route guard so
   `/dashboard` requires a session.
2. Publish real Terms of Service and Privacy Policy and link them from register.
3. Supabase schema + migrations; wire meters/readings/appliances to real
   persistence.
4. Trusted tariff calculations on the API (beyond forecast endpoints).
5. Make meters/readings/appliances/plan interactive (create/edit/save).
6. Expo mobile app (`apps/mobile`) reusing `@billsmart/shared`.
7. Reading-day reminders (in-app first; push notifications later).
8. Automated tests (unit tests for `packages/shared` calc helpers and the auth
   validation rules first).

## How to run (Windows PowerShell)

**Terminal 1 — FastAPI forecast service**

```powershell
cd services/api
.\.venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Next.js**

```powershell
cd C:\Users\User\Documents\BillSmart-pk
npm install        # first time only (or after dependency changes)
npm run dev
```

Then open **http://localhost:3000** in your browser.

Public pages to view locally:

- Welcome — http://localhost:3000/
- Sign in — http://localhost:3000/login
- Create account — http://localhost:3000/register
- Forgot password — http://localhost:3000/forgot-password
- Dashboard demo (moved) — http://localhost:3000/dashboard

Other commands (run from `C:\Users\User\BillSmart`):

```powershell
npm run build      # production build of the website
npm run start      # serve the production build (run build first)
npm run lint       # lint the website
npm run typecheck  # TypeScript checks across workspaces
```

To stop the dev server, press `Ctrl + C` in the PowerShell window.
