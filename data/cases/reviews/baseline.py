import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")

# Single words and pairs of words, so that "not good" is its own feature.
model = make_pipeline(TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True), LogisticRegression(C=3, max_iter=1000))
print("local AUC", cross_val_score(model, train.text, train.positive, cv=5, scoring="roc_auc").mean().round(4))

model.fit(train.text, train.positive)
test[["id"]].assign(positive=model.predict_proba(test.text)[:, 1]).to_csv("submission.csv", index=False)
