"""BillSmart forecast API.  Run:  uvicorn app.main:app --reload --port 8000   (from services/api)"""
from __future__ import annotations
import os, warnings
from contextlib import asynccontextmanager
from datetime import date
from typing import Optional

import joblib
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from . import logic

MODEL_PATH = os.environ.get("MODEL_PATH", os.path.join(os.path.dirname(__file__), "..", "models", "global_model.joblib"))
ORIGINS = os.environ.get("CORS_ORIGINS", "http://localhost:3000").split(",")
state: dict = {"model": None, "meta": {}}


@asynccontextmanager
async def lifespan(_: FastAPI):
    if os.path.exists(MODEL_PATH):
        bundle = joblib.load(MODEL_PATH)
        state["model"], state["meta"] = bundle["model"], {k: v for k, v in bundle.items() if k != "model"}
        try:
            import sklearn
            if bundle.get("sklearn_version") and bundle["sklearn_version"] != sklearn.__version__:
                warnings.warn(f"model trained with scikit-learn {bundle['sklearn_version']}, running {sklearn.__version__}")
        except ImportError:
            pass
    yield


app = FastAPI(title="BillSmart forecast API", version="0.1.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_methods=["*"], allow_headers=["*"])

Units = Field(ge=0, le=2000)          # one day's units (kWh): 0 to 2000


class Appliance(BaseModel):
    name: str = Field(max_length=60)
    watts: float = Field(gt=0, le=20000)
    hours_per_day: float = Field(ge=0, le=24)
    quantity: int = Field(default=1, ge=1, le=50)


class ApplianceRequest(BaseModel):
    appliances: list[Appliance] = Field(min_length=1, max_length=100)


class DailyRequest(BaseModel):
    recent_daily_units: list[float] = Field(min_length=14, max_length=400)
    last_date: date
    days: int = Field(default=7, ge=1, le=31)


class MonthRequest(BaseModel):
    month_start: date
    daily_units_so_far: list[float] = Field(default_factory=list, max_length=31)
    target_units: float = Field(default=200, gt=0, le=5000)
    notice_margin: float = Field(default=0.95, gt=0.5, le=1.0)
    appliances: Optional[list[Appliance]] = Field(default=None, max_length=100)


@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": state["model"] is not None, "model_info": state["meta"]}


@app.post("/v1/estimate/appliances")
def estimate_appliances(req: ApplianceRequest):
    per_day = logic.appliance_units_per_day([a.model_dump() for a in req.appliances])
    return {"units_per_day": round(per_day, 2), "units_per_30_days": round(per_day * 30, 1),
            "per_appliance": [{"name": a.name, "units_per_day": round(a.watts * a.hours_per_day * a.quantity / 1000, 2)}
                              for a in req.appliances]}


@app.post("/v1/forecast/daily")
def forecast_daily(req: DailyRequest):
    if any(not (0 <= v <= 2000) for v in req.recent_daily_units):
        raise HTTPException(422, "each daily value must be between 0 and 2000 units")
    preds = logic.forecast_daily(state["model"], req.recent_daily_units, req.last_date, req.days)
    return {"method": "shared_random_forest" if state["model"] is not None else "recent_average_fallback",
            "predictions": preds}


@app.post("/v1/month/projection")
def month_projection(req: MonthRequest):
    if any(not (0 <= v <= 2000) for v in req.daily_units_so_far):
        raise HTTPException(422, "each daily value must be between 0 and 2000 units")
    est = logic.appliance_units_per_day([a.model_dump() for a in req.appliances]) if req.appliances else None
    try:
        return logic.month_projection(req.month_start, req.daily_units_so_far, req.target_units, req.notice_margin, est)
    except ValueError as e:
        raise HTTPException(422, str(e))
