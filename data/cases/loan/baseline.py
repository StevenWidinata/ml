import lightgbm as lgb
import pandas as pd
from sklearn.model_selection import StratifiedKFold, cross_val_score

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
y = train.pop("defaulted")
X, T = train.drop(columns="id"), test.drop(columns="id")
for c in X.select_dtypes("object"):
    kinds = sorted(set(X[c].dropna()) | set(T[c].dropna()))
    X[c], T[c] = pd.Categorical(X[c], kinds), pd.Categorical(T[c], kinds)

model = lgb.LGBMClassifier(n_estimators=250, learning_rate=0.03, num_leaves=8, min_child_samples=30, verbose=-1,
                           n_jobs=3, random_state=0, importance_type="gain")
folds = StratifiedKFold(5, shuffle=True, random_state=0)
print(f"local AUC {cross_val_score(model, X, y, cv=folds, scoring='roc_auc').mean():.4f}")

model.fit(X, y)
print(pd.Series(model.feature_importances_, X.columns).sort_values(ascending=False).head(4).round())
pd.DataFrame({"id": test["id"], "defaulted": model.predict_proba(T)[:, 1]}).to_csv("submission.csv", index=False)
