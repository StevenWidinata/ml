import pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
y = train.pop("churned")
X, T = train.drop(columns="id"), test.drop(columns="id")
text = X.select_dtypes("object").columns.tolist()
numbers = [c for c in X if c not in text]

model = make_pipeline(
    make_column_transformer(
        (make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), numbers),
        (OneHotEncoder(handle_unknown="ignore", min_frequency=5), text)),
    LogisticRegression(C=0.3, max_iter=2000))

folds = StratifiedKFold(5, shuffle=True, random_state=0)
scores = cross_val_score(model, X, y, cv=folds, scoring="roc_auc")
print(f"local AUC {scores.mean():.4f}, folds from {scores.min():.4f} to {scores.max():.4f}")

model.fit(X, y)
pd.DataFrame({"id": test["id"], "churned": model.predict_proba(T)[:, 1]}).to_csv("submission.csv", index=False)
