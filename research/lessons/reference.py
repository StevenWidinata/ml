"""scikit-learn answers that the browser models are tested against. Writes reference.json."""
import json
from pathlib import Path
import numpy as np
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis, QuadraticDiscriminantAnalysis
from sklearn.ensemble import AdaBoostClassifier, GradientBoostingClassifier
from sklearn.gaussian_process import GaussianProcessRegressor
from sklearn.gaussian_process.kernels import RBF, ConstantKernel
from sklearn.linear_model import ElasticNet, Lasso, LinearRegression, LogisticRegression, Ridge
from sklearn.naive_bayes import GaussianNB
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier
r = np.random.default_rng(3); n = 90
y = r.integers(0, 2, n); a = r.uniform(0, np.pi, n)
X = np.c_[np.where(y, .27 + .55 * np.cos(a), -.27 - .55 * np.cos(a)), np.where(y, -.12 + .62 * np.sin(a), .12 - .62 * np.sin(a))] + r.normal(0, .2, (n, 2))
Q = r.uniform(-.9, .9, (25, 2)); P = lambda m: m.fit(X, y).predict_proba(Q)[:, 1].tolist(); K = dict(tol=1e-10, max_iter=10000)
two = [
 dict(kind="logistic", params=dict(C=1, degree=1), p=P(LogisticRegression(C=1, **K))), dict(kind="logistic", params=dict(C=.1, degree=3), p=P(make_pipeline(PolynomialFeatures(3, include_bias=False), LogisticRegression(C=.1, **K)))),
 dict(kind="naive-bayes", params={}, p=P(GaussianNB(var_smoothing=0))), dict(kind="lda", params={}, p=P(LinearDiscriminantAnalysis())), dict(kind="qda", params={}, p=P(QuadraticDiscriminantAnalysis())),
 dict(kind="tree", params=dict(depth=3, minLeaf=5), p=P(DecisionTreeClassifier(max_depth=3, min_samples_leaf=5, random_state=0))),
 dict(kind="boosting", params=dict(trees=20, rate=.2, depth=2, minLeaf=5), p=P(GradientBoostingClassifier(n_estimators=20, learning_rate=.2, max_depth=2, min_samples_leaf=5, random_state=0))),
 dict(kind="boosting", params=dict(trees=15, rate=.2, leaves=5, minLeaf=5), p=P(GradientBoostingClassifier(n_estimators=15, learning_rate=.2, max_depth=None, max_leaf_nodes=5, min_samples_leaf=5, random_state=0))),
 dict(kind="adaboost", params=dict(trees=12), p=((AdaBoostClassifier(n_estimators=12, random_state=0).fit(X, y).decision_function(Q) / 2 + 1) / 2).tolist())]
# scikit-learn 1.6 counts each stump twice in the two-class score; halving it gives the share of the vote.
svm = [dict(C=C, gamma=g, d=SVC(C=C, gamma=g, tol=1e-6).fit(X, y).decision_function(Q).tolist()) for C, g in ((1, 1), (10, 5), (.5, 20))]
x = r.uniform(-.95, .95, 40); t = .55 * np.sin(4.2 * x) + r.normal(0, .15, 40); q = np.linspace(-.9, .9, 15)
R = lambda m, d: make_pipeline(PolynomialFeatures(d, include_bias=False), StandardScaler(), m).fit(x[:, None], t).predict(q[:, None]).tolist()
L = dict(tol=1e-12, max_iter=2000000)
one = [dict(kind="linear", value=5, p=R(LinearRegression(), 5)), dict(kind="ridge", value=.1, p=R(Ridge(.1), 10)), dict(kind="ridge", value=10, p=R(Ridge(10), 10)), dict(kind="lasso", value=.02, p=R(Lasso(.02, **L), 10)), dict(kind="elastic-net", value=.05, p=R(ElasticNet(.05, l1_ratio=.5, **L), 10))]
g = GaussianProcessRegressor(ConstantKernel(.25) * RBF(.3), alpha=.15 ** 2, optimizer=None).fit(x[:, None], t); m, s = g.predict(q[:, None], return_std=True)
Path(__file__).with_name("reference.json").write_text(json.dumps(dict(X=X.tolist(), y=y.tolist(), Q=Q.tolist(), two=two, svm=svm, x=x.tolist(), t=t.tolist(), q=q.tolist(), one=one, gp=dict(width=.3, noise=.15, p=m.tolist(), s=np.sqrt(s ** 2 + .15 ** 2).tolist()))))
