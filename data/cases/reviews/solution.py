import re
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import GroupKFold
from sklearn.pipeline import make_pipeline, make_union

train, test = pd.read_csv("train.csv"), pd.read_csv("test.csv")
y = train.positive.to_numpy()

def clean(text):
    text = re.sub(r"<[^>]+>|https?://\S+", " ", text).lower()
    return re.sub(r"\s+", " ", text).strip()

def places(text):
    """Marks the words of the first and last sentence, and glues a negation to the word it turns around."""
    parts = [s for s in re.split(r"(?<=[.!?])\s*", text) if s]
    def tag(sentence, mark):
        sentence = re.sub(r"\b(not|tidak|gk|bisa bilang|call)\b[^.]*?(\w+)[.!?]*$", r"\1 not_\2", sentence)
        return " ".join(mark + word for word in sentence.split())
    if len(parts) < 2:
        return tag(text, "first_")
    return " ".join([tag(parts[0], "first_"), tag(parts[-1], "last_")] + [tag(s, "") for s in parts[1:-1]])

def ends(text, n=25):
    words = text.split()
    return text if len(words) <= 2 * n else " ".join(words[:n] + ["|"] + words[-n:])

words = lambda **k: TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True, **k)
letters = lambda: TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), min_df=3, sublinear_tf=True)   # survives typos
views = {
    "places": (places, lambda: words(token_pattern=r"\S+")),
    "both ends": (ends, lambda: make_union(words(), letters())),
}

# Some reviews appear twice. Copies must stay in the same fold, or the model is examined on rows it has seen.
folds = list(GroupKFold(5).split(train, y, train.text.factorize()[0]))
oof, final = 0, 0
for name, (prepare, features) in views.items():
    A, B = train.text.map(clean).map(prepare), test.text.map(clean).map(prepare)
    local, sent = np.zeros(len(y)), 0
    for a, b in folds:
        model = make_pipeline(features(), LogisticRegression(C=3, max_iter=1000)).fit(A[a], y[a])
        local[b] = model.decision_function(A[b])
        sent = sent + model.decision_function(B) / 5
    print(name, roc_auc_score(y, local).round(4))
    oof, final = oof + local, final + sent
print("blend", roc_auc_score(y, oof).round(4))
test[["id"]].assign(positive=1 / (1 + np.exp(-final / 2))).to_csv("submission.csv", index=False)
