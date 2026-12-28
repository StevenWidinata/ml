"""How many first-place posts name each method. Prints short extracts to check by hand. Usage: python usage.py [method ...]"""
import json, re, sys
from pathlib import Path
from tags import load
W = {
 "knn": r"\bk-?nn\b|nearest neighbou?rs?", "linear": r"linear regression|\bOLS\b", "ridge": r"\bridge\b", "lasso": r"\blasso\b", "elastic-net": r"elastic ?net", "logistic": r"logistic regression|\blogreg\b", "naive-bayes": r"na[iï]ve ?bayes|\bNB-?SVM\b",
 "svm": r"\bSV[MRC]\b|support vector", "lda-qda": r"\bQDA\b|discriminant analysis", "gaussian-process": r"gaussian process", "gam": r"\bGAMs?\b|additive model", "tree": r"decision trees?\b", "bagging": r"\bbagg(?:ing|ed)\b", "random-forest": r"random ?forests?", "extra-trees": r"extra[- ]?trees|extremely randomi[sz]ed", "adaboost": r"ada ?boost",
 "gradient-boosting": r"\bGBMs?\b|\bGBDTs?\b|gradient boost", "xgboost": r"xgboost|\bxgb\b", "lightgbm": r"light ?gbm|\blgbm?\b", "catboost": r"cat ?boost", "voting": r"majority vot|\bvoting\b", "blending": r"\bblend", "hill-climbing": r"hill[- ]?climb|greedy (?:ensemble|selection|forward)|caruana", "stacking": r"\bstack(?:ing|ed|er)\b|meta[- ]?(?:model|learner)|second[- ]level",
 "k-means": r"k-?means", "hierarchical": r"hierarchical cluster|agglomerative", "dbscan": r"(?<!h)dbscan", "hdbscan": r"hdbscan", "gmm": r"gaussian mixture|\bGMMs?\b", "pca": r"\bPCA\b|principal component", "svd": r"\bSVD\b|singular value", "nmf": r"\bNMF\b|non-?negative matrix", "tsne": r"t-?sne", "umap": r"\bumap\b", "isolation-forest": r"isolation forest", "lof": r"local outlier factor", "autoencoder": r"auto-?encoder|\bDAE\b|\bVAE\b",
 "mlp": r"\bMLPs?\b|multi-?layer perceptron", "embeddings": r"(?:entity|categorical) embedding|embedding layer", "tabnet": r"tabnet", "ft-transformer": r"ft-?transformer", "tabm": r"\btabm\b", "tabpfn": r"tabpfn", "autogluon": r"autogluon",
 "tfidf": r"tf-?idf", "word-vectors": r"word2vec|\bglove\b|fast-?text", "rnn": r"\bLSTMs?\b|\bGRUs?\b", "bert": r"(?<![a-z])bert\b", "roberta": r"roberta", "deberta": r"deberta", "modernbert": r"modernbert", "sentence-embeddings": r"sentence[- ]?(?:bert|transformer|embedding)|\be5\b|\bbge\b", "llm": r"\bQLoRA\b|\bLoRA\b|qwen|llama|mistral|gemma",
 "cnn": r"\bCNNs?\b", "resnet": r"resnet|resnext", "efficientnet": r"efficient ?net|\beffnet", "vit": r"\bviT\b|vision transformer|dino ?v[23]", "swin": r"\bswin", "yolo": r"\byolo", "unet": r"\bu-?net", "whisper": r"whisper", "arima": r"s?arima\b", "exponential-smoothing": r"exponential smoothing|holt-?winters", "prophet": r"\bprophet\b", "lag-features": r"\blag(?:ged|s)?\b|rolling (?:mean|window|average)", "matrix-factorisation": r"matrix factori[sz]ation|\bALS\b|\bBPR\b", "ranking": r"lambda ?(?:rank|mart)|\branker\b|re-?rank", "graph-networks": r"\bGNNs?\b|graph (?:neural|conv|attention)|\bGCN\b", "reinforcement-learning": r"reinforcement learning|\bPPO\b|self-?play|monte carlo tree|\bMCTS\b",
 "target-encoding": r"(?:target|mean|likelihood) encod", "head-tail": r"head ?(?:\+|and|&) ?tail|first \d+ and (?:the )?last \d+", "sliding-window": r"sliding window", "spelling": r"spell(?:ing)?[- ]?(?:check|correct)|\btypos?\b|misspell", "adversarial": r"adversarial validation", "group-folds": r"group ?k-?fold|stratified ?group", "augmentation": r"augmentation", "spectrograms": r"spectrogram|\bmel\b", "back-translation": r"back-?translat", "smote": r"smote|oversampl|undersampl", "outliers": r"\boutliers?\b", "imputation": r"\bimput", "optuna": r"optuna",
}
if __name__ == "__main__":
    win, seen = [], set()
    for r in sorted(load(), key=lambda r: -r["year"]):
        if r["rank"] == 1 and r["competition"] not in seen: seen.add(r["competition"]); win.append(r)
    title = {w["id"]: (w["title"], w["kind"]) for w in json.loads((Path(__file__).parents[2] / "content/winners/data.json").read_text(encoding="utf8"))["winners"]}
    out = {}
    for name, rule in W.items():
        rx = re.compile(rule, 0 if name in ("bert",) else re.I); hits = [(r, m) for r in win if (m := rx.search(r["text"]))]
        tab = [h for h in hits if title[h[0]["competition"]][1] == "tabular"]
        out[name] = {"all": len(hits), "tabular": len(tab), "recent": sum(h[0]["year"] >= 2023 for h in hits)}
        if name in sys.argv[1:]:
            print(f"\n## {name} {out[name]}")
            for r, m in hits[:14]: print(f"[{r['competition']} {r['year']} {title[r['competition']][0][:38]}]", " ".join(r["text"][max(0, m.start() - 70):m.end() + 80].split()))
    kinds = [title[w["competition"]][1] for w in win]
    (Path(__file__).parents[2] / "content/winners/usage.json").write_text(json.dumps({"posts": len(win), "tabular": kinds.count("tabular"), "recent": sum(w["year"] >= 2023 for w in win), "methods": out}, indent=1))
    print(len(win), kinds.count("tabular"), " ".join(f"{k}:{v['all']}/{v['tabular']}/{v['recent']}" for k, v in out.items()))
