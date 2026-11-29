# ===== Train the shared (global) forecast model on PRECON and save models/global_model.joblib =====
# Works as a single Google Colab cell, or locally:  python train_global_model.py
import os, glob, datetime
import numpy as np, pandas as pd, joblib, sklearn
from sklearn.ensemble import RandomForestRegressor

DRIVE_FOLDER = "/content/drive/MyDrive/PRECON"            # folder with the PRECON house files
SAVE_TO = os.path.join(DRIVE_FOLDER, "results", "global_model.joblib")
try:
    from google.colab import drive
    drive.mount("/content/drive")
except ImportError:
    pass
os.makedirs(os.path.dirname(SAVE_TO), exist_ok=True)

def load_house(path):
    d = pd.read_csv(path) if path.lower().endswith(".csv") else pd.read_excel(path)
    cols = {c.lower().strip(): c for c in d.columns}
    if "date_time" not in cols or "usage_kw" not in cols:
        return None
    x = pd.DataFrame({"t": pd.to_datetime(d[cols["date_time"]], errors="coerce"),
                      "kw": pd.to_numeric(d[cols["usage_kw"]], errors="coerce")}).dropna().set_index("t").sort_index()
    x = x[~x.index.duplicated()]
    daily = pd.DataFrame({"units": x["kw"].resample("D").sum() / 60, "minutes": x["kw"].resample("D").count()})
    return daily[daily["minutes"] >= 0.9 * 1440]["units"].asfreq("D")

frames = []
for f in sorted(glob.glob(os.path.join(DRIVE_FOLDER, "*.csv")) + glob.glob(os.path.join(DRIVE_FOLDER, "*.xlsx"))):
    s = load_house(f)
    if s is None or s.notna().sum() <= 40:
        continue
    d = pd.DataFrame({"date": s.index, "units": s.values})
    d["yesterday"], d["lag7"] = d["units"].shift(1), d["units"].shift(7)
    d["avg7"], d["avg14"] = d["units"].shift(1).rolling(7).mean(), d["units"].shift(1).rolling(14).mean()
    frames.append(d)
assert frames, "No houses loaded: check DRIVE_FOLDER"
df = pd.concat(frames, ignore_index=True)
df["weekday"] = df["date"].dt.weekday
df = df.dropna().query("avg14 > 0.5")

# same features as services/api/app/logic.py -> rel_features()
X = np.column_stack([df["yesterday"] / df["avg14"], df["lag7"] / df["avg14"], df["avg7"] / df["avg14"],
                     df["weekday"], (df["weekday"] >= 5).astype(int)])
y = df["units"] / df["avg14"]
model = RandomForestRegressor(n_estimators=300, min_samples_leaf=3, random_state=42, n_jobs=-1).fit(X, y)

joblib.dump({"model": model, "sklearn_version": sklearn.__version__, "trained_houses": len(frames),
             "training_rows": int(len(df)), "trained_until": str(df["date"].max().date()),
             "saved_on": datetime.date.today().isoformat()}, SAVE_TO)
print("Saved:", SAVE_TO, "| houses:", len(frames), "| rows:", len(df), "| scikit-learn", sklearn.__version__)
print("Copy it to services/api/models/global_model.joblib and install the same scikit-learn version.")
