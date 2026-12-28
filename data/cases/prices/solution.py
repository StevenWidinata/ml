import lightgbm as lgb
import numpy as np
import pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.model_selection import KFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

def features(d):
    d = d.drop(columns="id")
    typo = d.area_m2 / d.rooms > 100      # one zero too many
    d.loc[typo, "area_m2"] /= 10
    return d.assign(log_area=np.log(d.area_m2))

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
y = np.log1p(train.pop("price")).to_numpy()
X, T = features(train), features(test)
text = X.select_dtypes("object").columns.tolist()
numbers = [c for c in X if c not in text]
Xc, Tc = X.copy(), T.copy()
for c in text:
    kinds = sorted(set(X[c]) | set(T[c]))
    Xc[c], Tc[c] = pd.Categorical(X[c], kinds), pd.Categorical(T[c], kinds)

def linear():
    prepare = make_column_transformer(
        (make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), numbers),
        (OneHotEncoder(handle_unknown="ignore"), text))
    return make_pipeline(prepare, Ridge(5))

def boosted():
    return lgb.LGBMRegressor(n_estimators=900, learning_rate=0.03, num_leaves=12, min_child_samples=30, subsample=0.8,
                             subsample_freq=1, colsample_bytree=0.7, verbose=-1, n_jobs=3, random_state=0)

def run(make, X, T):
    oof, new = np.zeros(len(X)), np.zeros(len(T))
    for a, b in KFold(5, shuffle=True, random_state=0).split(X):
        model = make().fit(X.iloc[a], y[a])
        oof[b], new = model.predict(X.iloc[b]), new + model.predict(T) / 5
    return oof, new

rmse = lambda p: np.sqrt(np.mean((p - y) ** 2))
a, b = run(linear, X, T), run(boosted, Xc, Tc)
print(f"ridge {rmse(a[0]):.4f}  LightGBM {rmse(b[0]):.4f}")
for w in (0, 0.2, 0.4, 0.6):
    print(f"{w} ridge + {1 - w} LightGBM  {rmse(w * a[0] + (1 - w) * b[0]):.4f}")
pd.DataFrame({"id": test["id"], "price": np.expm1(0.4 * a[1] + 0.6 * b[1])}).to_csv("submission.csv", index=False)
