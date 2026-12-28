"""scikit-learn answers for tests/score.test.ts."""
import json
from pathlib import Path
import numpy as np
from sklearn.metrics import *
r = np.random.default_rng(0); y = r.integers(0, 2, 200); p = np.round(np.clip(y * .3 + r.random(200) * .7, 0.01, .99), 2); a = r.lognormal(3, 1, 200); b = a * r.lognormal(0, .3, 200); c = r.choice(list("abc"), 200); d = np.where(r.random(200) < .7, c, r.choice(list("abc"), 200))
f = lambda v: np.asarray(v).tolist()
Path(__file__).with_name("score_reference.json").write_text(json.dumps([dict(metric=m, y=f(u), p=f(v), score=float(s)) for m, u, v, s in [
 ("auc", y, p, roc_auc_score(y, p)), ("ap", y, p, average_precision_score(y, p)), ("logloss", y, p, log_loss(y, p)), ("rmsle", a, b, root_mean_squared_log_error(a, b)), ("rmse", a, b, root_mean_squared_error(a, b)), ("mae", a, b, mean_absolute_error(a, b)),
 ("accuracy", c, d, accuracy_score(c, d)), ("macro-f1", c, d, f1_score(c, d, average="macro")), ("ari", c, d, adjusted_rand_score(c, d))]]))
