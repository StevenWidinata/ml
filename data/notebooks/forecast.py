# %% [en]
# # Forecasting: lags, a booster and exams in the past
# Works as it is on the store sales practice case. Each check trains on the past and predicts the 28 days after it, exactly like the hidden test.
# %% [id]
# # Meramal: lag, boosting, dan ujian di masa lalu
# Langsung jalan di kasus latihan penjualan toko. Tiap pemeriksaan melatih di masa lalu dan meramal 28 hari sesudahnya, persis seperti test tersembunyi.
# %%
# pip install lightgbm
import numpy as np, pandas as pd
import lightgbm as lgb

ID, DATE, TARGET, KEYS = "id", "date", "sales", ["store", "item"]
KNOWN = ["promo", "holiday"]     # columns whose future values you really have
AHEAD, EXAMS, SEEDS = 28, 3, 2   # days to predict, practice exams, seeds

train, test = pd.read_csv("train.csv", parse_dates=[DATE]), pd.read_csv("test.csv", parse_dates=[DATE])
data = pd.concat([train, test], ignore_index=True).sort_values([*KEYS, DATE], kind="stable").reset_index(drop=True)
data["y"] = np.log1p(data[TARGET])
end = train[DATE].max()
assert (test[DATE].max() - end).days <= AHEAD, "AHEAD must cover the whole test period"

def score(truth, guess):         # RMSLE, lower is better
    return float(np.sqrt(np.mean((np.log1p(np.maximum(guess, 0)) - np.log1p(truth)) ** 2)))
# %% [en]
# ## Columns from the past
# Every lag is at least AHEAD days old. A shorter lag would look great here and be empty on the real test days.
# %% [id]
# ## Kolom dari masa lalu
# Tiap lag minimal berumur AHEAD hari. Lag yang lebih pendek terlihat hebat di sini, tetapi kosong di hari test sungguhan.
# %%
by = data.groupby(KEYS)["y"]
for k in (AHEAD, AHEAD + 7, AHEAD + 14):
    data[f"lag_{k}"] = by.shift(k)
for w in (7, 28, 56):
    data[f"mean_{w}"] = by.transform(lambda v: v.shift(AHEAD).rolling(w).mean())
data["weekday"], data["day"], data["month"], data["yearday"] = data[DATE].dt.dayofweek, data[DATE].dt.day, data[DATE].dt.month, data[DATE].dt.dayofyear
weeks = AHEAD // 7
data["same_weekday"] = data.groupby([*KEYS, "weekday"])["y"].transform(lambda v: v.shift(weeks).rolling(6).mean())
for k in KEYS:
    data[k] = data[k].astype("category")
columns = [*KEYS, *KNOWN, "weekday", "day", "month", "yearday", "same_weekday", *[c for c in data if c.startswith(("lag_", "mean_"))]]
# %% [en]
# ## Predict the change from the recent level
# Trees cannot go beyond the values they have seen. Predicting the difference from the recent average lets them follow a trend.
# %% [id]
# ## Ramal perubahan dari level terakhir
# Pohon tidak bisa melewati nilai yang pernah dilihatnya. Meramal selisih dari rata-rata terakhir membuatnya bisa mengikuti tren.
# %%
def forecast(past, future):
    past = past[past["mean_56"].notna()]
    total = 0
    for seed in range(SEEDS):
        model = lgb.LGBMRegressor(n_estimators=300, learning_rate=0.05, num_leaves=15, min_child_samples=40,
                                  subsample=0.8, subsample_freq=1, colsample_bytree=0.8, random_state=seed, verbose=-1)
        model.fit(past[columns], past["y"] - past["mean_28"])
        total = total + model.predict(future[columns])
    return np.expm1(total / SEEDS + future["mean_28"]), model

def last_weeks(past, future):    # the simple opponent: same weekday, last eight weeks
    recent = past[past[DATE] > past[DATE].max() - pd.Timedelta(days=56)]
    return future[[*KEYS, "weekday"]].merge(recent.groupby([*KEYS, "weekday"], observed=True)[TARGET].median().reset_index(), how="left")[TARGET].to_numpy()

results = []
for i in range(EXAMS, 0, -1):
    start = end - pd.Timedelta(days=AHEAD * i)
    past, future = data[data[DATE] <= start], data[(data[DATE] > start) & (data[DATE] <= start + pd.Timedelta(days=AHEAD))]
    guess, model = forecast(past, future)
    results.append((score(future[TARGET], last_weeks(past, future)), score(future[TARGET], guess)))
    print(f"exam after {start.date()}  last weeks {results[-1][0]:.4f}  booster {results[-1][1]:.4f}")
print("average", np.mean(results, axis=0).round(4))
print(pd.Series(model.feature_importances_, columns).sort_values(ascending=False).head(8).to_dict())
# %%
guess, _ = forecast(data[data[DATE] <= end], data[data[DATE] > end])
rows = data[data[DATE] > end].assign(**{TARGET: np.maximum(guess, 0)})[[ID, TARGET]].sort_values(ID)
assert len(rows) == len(test) and rows[TARGET].notna().all()
rows.to_csv("submission.csv", index=False)
