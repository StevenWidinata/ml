import pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
y, patient = train.pop("tremor"), train["patient"]
X, T = train.drop(columns=["id", "patient"]), test.drop(columns=["id", "patient"])
numbers = [c for c in X if c != "device"]

model = make_pipeline(
    make_column_transformer(
        (make_pipeline(SimpleImputer(strategy="median", add_indicator=True), StandardScaler()), numbers),
        (OneHotEncoder(handle_unknown="ignore"), ["device"])),
    LogisticRegression(C=0.1, max_iter=2000))

# The test holds new patients, so every patient stays in one fold.
scores = -cross_val_score(model, X, y, groups=patient, cv=GroupKFold(5), scoring="neg_log_loss")
print(f"local log loss {scores.mean():.4f}, folds from {scores.min():.4f} to {scores.max():.4f}")

model.fit(X, y)
pd.DataFrame({"id": test["id"], "tremor": model.predict_proba(T)[:, 1]}).to_csv("submission.csv", index=False)
