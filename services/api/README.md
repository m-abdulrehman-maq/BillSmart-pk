# BillSmart forecast API (FastAPI)

Put this folder at `services/api` in the repo.

## Run
```bash
cd services/api
python -m venv .venv && .venv\Scripts\activate      # Windows  (Mac/Linux: source .venv/bin/activate)
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Open http://localhost:8000/docs to try every endpoint in the browser.

## Model file
1. Run `ml/train_global_model.py` in Google Colab (one cell). It saves `global_model.joblib` in Drive, `PRECON/results/`.
2. Copy it to `services/api/models/global_model.joblib` (do NOT commit it if it is big; it is listed in .gitignore).
3. Install the same scikit-learn version that the script printed.
Without the file the API still runs: daily forecast falls back to the recent average and `/health` says `model_loaded: false`.

## Endpoints
| Method | Path | Does |
|---|---|---|
| GET | `/health` | status, model info |
| POST | `/v1/estimate/appliances` | units/day from watts x hours x quantity (new home, stage A) |
| POST | `/v1/forecast/daily` | next N days from the last 14+ daily readings (shared Random Forest) |
| POST | `/v1/month/projection` | month-end total, status `on_track / notice / over / already_over`, date the target is crossed, daily budget |

`/v1/month/projection` stages: A = no readings (appliance estimate), B = 1 to 6 days (blend of own average and appliances, weight n/(n+14)), C = 7+ days (last-7-days average x days left; best method in our tests).

## What is validated and what is not
* Month-end warning and the 190-unit notice: tested on PRECON (42 Lahore homes), see the results folder.
* Weather is NOT used: it gave no gain in our test (one year of data).
* The daily model needs 14 days of readings. For a brand-new home use the appliance estimate until then.
* No login yet: put it behind Supabase auth or an API key before real users.

## Tests
`python -m pytest -q`
