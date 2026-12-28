import numpy as np
import pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
y = np.log1p(train.pop("price"))  # RMSLE on prices is RMSE on their logs
X, T = train.drop(columns="id"), test.drop(columns="id")
text = X.select_dtypes("object").columns.tolist()
numbers = [c for c in X if c not in text]

model = make_pipeline(
    make_column_transformer(
        (make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), numbers),
        (OneHotEncoder(handle_unknown="ignore"), text)),
    Ridge(5))

folds = KFold(5, shuffle=True, random_state=0)
scores = -cross_val_score(model, X, y, cv=folds, scoring="neg_root_mean_squared_error")
print(f"local RMSLE {scores.mean():.4f}, folds from {scores.min():.4f} to {scores.max():.4f}")

model.fit(X, y)
pd.DataFrame({"id": test["id"], "price": np.expm1(model.predict(T))}).to_csv("submission.csv", index=False)
