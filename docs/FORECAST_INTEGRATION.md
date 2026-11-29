# Forecast service integration

The Next.js app (`apps/web`) calls the FastAPI forecast service when
`NEXT_PUBLIC_FORECAST_API_URL` is reachable. If the service is down, slow
(>5s), or returns an error, the UI falls back to local helpers in
`forecast.ts` / `@billsmart/shared` and shows
**Local estimate (forecast service offline)**.

## Run both servers

**Terminal 1 — FastAPI**

```powershell
cd services/api
.\.venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Next.js**

```powershell
cd <repo-root>
npm run dev
```

Open http://localhost:3000 (CORS allows this origin). Swagger: http://127.0.0.1:8000/docs

Env (optional): copy `apps/web/.env.example` → `.env.local` and set
`NEXT_PUBLIC_FORECAST_API_URL=http://127.0.0.1:8000`.

## Manual test checklist

1. **Health** — with API up, open Dashboard: badge should be **AI forecast** /
   **Appliance estimate** / stage label (not the offline badge).
2. **Offline fallback** — stop uvicorn, refresh Dashboard: page still loads;
   badge shows **Local estimate (forecast service offline)**; no blank screen.
3. **Month projection** — Against target card shows month-end forecast, status
   (`Safe` / `Close to your target` / `Over target`), daily budget, and
   estimated cross date when over.
4. **Forecast chart** — with ≥14 daily consumption points: next 7 days from
   `/v1/forecast/daily`. With fewer points: message **Needs 14 days of readings**
   and appliance-based fill.
5. **Estimate** (`/estimate`) — units come from `/v1/estimate/appliances`
   (or local appliance math); PKR still from shared tariff slabs.
6. **Alerts** (`/alerts`) — when projection status is `notice` or `over`
   (or `already_over`), an overrun alert appears; reading-day alerts unchanged.
7. **Mock mode** — leave `NEXT_PUBLIC_USE_MOCK` true/unset; demo data and
   Demo badge still work with the forecast API online or offline.

## Client surface

| Function | Path |
| --- | --- |
| `health()` | `GET /health` |
| `estimateAppliances()` | `POST /v1/estimate/appliances` |
| `forecastDaily()` | `POST /v1/forecast/daily` |
| `monthProjection()` | `POST /v1/month/projection` |

Implementation: `apps/web/src/lib/data/forecast-client.ts` (zod-validated,
5s timeout). Live + fallback: `forecast-live.ts`.
