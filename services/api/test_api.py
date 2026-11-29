import os, sys, tempfile
import joblib, numpy as np
from sklearn.ensemble import RandomForestRegressor
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

def _client(with_model: bool):
    path = os.path.join(tempfile.mkdtemp(), "m.joblib")
    if with_model:
        rng = np.random.default_rng(0)
        X = rng.uniform(0.5, 1.5, (300, 5)); X[:, 3] = rng.integers(0, 7, 300); X[:, 4] = (X[:, 3] >= 5)
        joblib.dump({"model": RandomForestRegressor(n_estimators=10, random_state=0).fit(X, X[:, 0]), "trained_houses": 0}, path)
    os.environ["MODEL_PATH"] = path
    import importlib, app.main as m
    importlib.reload(m)
    return TestClient(m.app).__enter__()

def test_health_and_model_flag():
    assert _client(True).get("/health").json()["model_loaded"] is True
    assert _client(False).get("/health").json()["model_loaded"] is False

def test_daily_forecast_with_and_without_model():
    body = {"recent_daily_units": [10.0] * 14, "last_date": "2026-11-14", "days": 3}
    for flag in (True, False):
        r = _client(flag).post("/v1/forecast/daily", json=body)
        assert r.status_code == 200 and len(r.json()["predictions"]) == 3
        assert r.json()["predictions"][0]["date"] == "2026-11-15"

def test_daily_needs_14_days():
    r = _client(False).post("/v1/forecast/daily", json={"recent_daily_units": [5] * 10, "last_date": "2026-11-14"})
    assert r.status_code == 422

def test_rejects_bad_values():
    r = _client(False).post("/v1/forecast/daily", json={"recent_daily_units": [5] * 13 + [-1], "last_date": "2026-11-14"})
    assert r.status_code == 422

def test_month_stage_c_over_target():
    r = _client(False).post("/v1/month/projection", json={"month_start": "2026-11-01", "daily_units_so_far": [8.0] * 14, "target_units": 200})
    j = r.json()
    assert j["stage"] == "C" and j["projected_month_total"] == 8 * 30 and j["status"] == "over"
    assert j["estimated_date_target_is_crossed"] is not None

def test_month_on_track_and_notice():
    c = _client(False)
    assert c.post("/v1/month/projection", json={"month_start": "2026-11-01", "daily_units_so_far": [5.0] * 10}).json()["status"] == "on_track"
    assert c.post("/v1/month/projection", json={"month_start": "2026-11-01", "daily_units_so_far": [6.45] * 10}).json()["status"] == "notice"

def test_month_already_over():
    j = _client(False).post("/v1/month/projection", json={"month_start": "2026-11-01", "daily_units_so_far": [30.0] * 8}).json()
    assert j["status"] == "already_over"

def test_new_home_with_appliances_stage_a_and_b():
    c = _client(False)
    ap = [{"name": "AC", "watts": 1500, "hours_per_day": 4}, {"name": "Fridge", "watts": 150, "hours_per_day": 24}]
    a = c.post("/v1/month/projection", json={"month_start": "2026-11-01", "daily_units_so_far": [], "appliances": ap}).json()
    assert a["stage"] == "A" and abs(a["daily_rate_used"] - 9.6) < 0.01
    b = c.post("/v1/month/projection", json={"month_start": "2026-11-01", "daily_units_so_far": [5.0] * 3, "appliances": ap}).json()
    assert b["stage"] == "B" and 5.0 < b["daily_rate_used"] < 9.6

def test_month_needs_some_input():
    assert _client(False).post("/v1/month/projection", json={"month_start": "2026-11-01", "daily_units_so_far": []}).status_code == 422

def test_appliance_estimate():
    r = _client(False).post("/v1/estimate/appliances", json={"appliances": [{"name": "Fan", "watts": 75, "hours_per_day": 10, "quantity": 2}]}).json()
    assert r["units_per_day"] == 1.5
