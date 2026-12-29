"""Reference values from scikit-learn, SciPy and statistics by hand, for tests/signals.test.ts."""
import json
from pathlib import Path
import numpy as np
from scipy.ndimage import correlate
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import ndcg_score
T = ["Great phone, great battery", "The battery died after two days", "I love the camera on this phone"]; out = {"texts": T}
for k, v in {"words": TfidfVectorizer(), "characters": TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 3))}.items():
    M = v.fit_transform(T).toarray(); n = v.get_feature_names_out(); out[k] = [{n[j]: round(float(r[j]), 6) for j in np.flatnonzero(r)} for r in M]
g = np.random.default_rng(0); P = g.integers(0, 10, (6, 6)); K = g.integers(-2, 3, (3, 3)); out["filter"] = dict(picture=P.ravel().tolist(), kernel=K.ravel().tolist(), result=correlate(P, K, mode="nearest").ravel().tolist())
hits = [0, 1, 1, 0, 0, 1, 0, 0, 0, 0]; out["ndcg"] = float(ndcg_score([hits], [list(range(10, 0, -1))]))
Path(__file__).with_name("signals_reference.json").write_text(json.dumps(out)); print(out["ndcg"])
