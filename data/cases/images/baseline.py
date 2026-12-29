import pandas as pd
from lightgbm import LGBMClassifier
from sklearn.model_selection import cross_val_score

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
pixels = [f"p{i}" for i in range(256)]              # p0 to p15 is the top row

# Every pixel is a column. The model does not know that p17 lies below p1.
model = LGBMClassifier(n_estimators=80, learning_rate=0.05, num_leaves=15, colsample_bytree=0.3, verbose=-1, n_jobs=3)
print("local accuracy", cross_val_score(model, train[pixels], train["shape"], cv=3).mean().round(4))

test[["id"]].assign(shape=model.fit(train[pixels], train["shape"]).predict(test[pixels])).to_csv("submission.csv", index=False)
