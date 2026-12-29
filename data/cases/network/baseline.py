import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
words = [c for c in train if c.startswith("word_")]

# Only the paper itself. links.csv is not used yet.
model = LogisticRegression(C=0.3, max_iter=1000)
print("local accuracy", cross_val_score(model, train[words], train.field, cv=5).mean().round(4))
test[["paper"]].assign(field=model.fit(train[words], train.field).predict(test[words])).to_csv("submission.csv", index=False)
