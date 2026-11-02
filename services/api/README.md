# services/api (reserved)

Reserved for the BillSmart **Python FastAPI** service, to be built in a later
milestone. It is intentionally not implemented yet.

## Purpose

- **Trusted calculations** — tariff/bill computations that must not be done in
  the client, kept server-side so the logic and official rates are consistent
  and verifiable.
- **Forecasting** — personalized usage forecasting in a later milestone.

## Separation from the JavaScript workspace

Python dependency management is kept **separate** from npm workspaces. This
service will use its own virtual environment and `requirements.txt` (or
`pyproject.toml`); it is not part of `npm install`.

## Planned setup (not runnable yet)

```powershell
# From services\api, once implemented:
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

A placeholder `requirements.txt` and `.env.example` are included so the folder
and its intended configuration are self-documenting. No real secrets belong in
`.env.example`.
