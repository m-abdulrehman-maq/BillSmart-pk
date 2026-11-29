"""Forecast logic for BillSmart. Pure functions, no web code (easy to test).

Validated on PRECON (42 Lahore homes):
  * month-end projection = units so far + (average of the last 7 days) x (days left)
  * daily forecast       = shared Random Forest trained on other homes (needs 14 days of readings)
"""
from __future__ import annotations
import calendar
from datetime import date, timedelta
from typing import Optional, Sequence
import numpy as np

MIN_HISTORY_DAYS = 14          # the daily model looks at the last 14 days
BLEND_K = 14                   # blend weight w = n / (n + K)


# ---------------- features (must match ml/train_global_model.py) ----------------
def rel_features(yest, lag7, avg7, avg14, weekday):
    yest, lag7, avg7, avg14, weekday = map(np.asarray, (yest, lag7, avg7, avg14, weekday))
    return np.column_stack([yest / avg14, lag7 / avg14, avg7 / avg14, weekday, (weekday >= 5).astype(int)])


# ---------------- appliance estimate (stage A) ----------------
def appliance_units_per_day(appliances: Sequence[dict]) -> float:
    """sum of watts x hours x quantity / 1000 = kWh (units) per day."""
    return float(sum(a["watts"] * a["hours_per_day"] * a.get("quantity", 1) for a in appliances) / 1000.0)


# ---------------- daily forecast (needs the shared model) ----------------
def forecast_daily(model, history: Sequence[float], last_date: date, days: int) -> list[dict]:
    if len(history) < MIN_HISTORY_DAYS:
        raise ValueError(f"need at least {MIN_HISTORY_DAYS} days of readings, got {len(history)}")
    hist = [float(x) for x in history]
    out = []
    for i in range(1, days + 1):
        day = last_date + timedelta(days=i)
        avg14 = float(np.mean(hist[-14:]))
        if model is None or avg14 <= 0.5:
            pred = avg14                                   # fallback: recent average
        else:
            X = rel_features([hist[-1]], [hist[-7]], [np.mean(hist[-7:])], [avg14], [day.weekday()])
            pred = float(model.predict(X)[0]) * avg14
        pred = max(pred, 0.0)
        hist.append(pred)
        out.append({"date": day.isoformat(), "units": round(pred, 2)})
    return out


# ---------------- month-end projection and warning ----------------
def month_projection(month_start: date, so_far: Sequence[float], target: float,
                     notice_margin: float, appliance_units_day: Optional[float] = None) -> dict:
    n_days = calendar.monthrange(month_start.year, month_start.month)[1]
    k = len(so_far)
    if k > n_days:
        raise ValueError(f"{k} daily values given, but the month has only {n_days} days")
    known = float(sum(so_far))
    left = n_days - k

    if k >= 7:
        stage, rate = "C", float(np.mean(so_far[-7:]))                # validated method
    elif k >= 1 and appliance_units_day is not None:
        w = k / (k + BLEND_K)
        stage, rate = "B", w * float(np.mean(so_far)) + (1 - w) * appliance_units_day
    elif k >= 1:
        stage, rate = "B", float(np.mean(so_far))                     # no appliance list: own average only
    elif appliance_units_day is not None:
        stage, rate = "A", appliance_units_day
    else:
        raise ValueError("send at least one day of readings or an appliance list")

    projected = known + rate * left
    if known > target:
        status = "already_over"
    elif projected > target:
        status = "over"
    elif projected > notice_margin * target:
        status = "notice"
    else:
        status = "on_track"

    cross_date = None
    if known <= target and rate > 0 and projected > target:
        d = int(np.ceil((target - known) / rate))                     # days from today until the target is passed
        cross_date = (month_start + timedelta(days=k - 1 + d)).isoformat()

    return {"stage": stage, "days_in_month": n_days, "days_recorded": k, "days_left": left,
            "units_so_far": round(known, 1), "daily_rate_used": round(rate, 2),
            "projected_month_total": round(projected, 1), "target_units": target,
            "notice_at_units": round(notice_margin * target, 1), "status": status,
            "estimated_date_target_is_crossed": cross_date,
            "daily_budget_to_stay_under_target": round(max(target - known, 0.0) / left, 2) if left > 0 else None}
