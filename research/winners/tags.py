"""Shared tag rules. A tag counts when a sentence mentions it and that sentence does not say it failed."""
import html, json, re
from pathlib import Path

CACHE = Path(__file__).with_name("cache")
RULES = {
    # models
    "lightgbm": r"light ?gbm|\blgbm?\b", "xgboost": r"xgb(oost)?\b", "catboost": r"cat ?boost",
    "random-forest": r"random ?forests?|extra ?trees", "linear": r"ridge|lasso|logistic regression|linear regression|elastic ?net",
    "knn": r"\bk-?nn\b|nearest neighbou?rs?", "svm": r"\bsv[mrc]\b", "mlp": r"\bmlps?\b|multi-?layer perceptron|dense (nn|network)",
    "rnn": r"\b(bi-?)?(lstm|gru|rnn)s?\b", "cnn": r"\bcnns?\b|resne[xs]?t|efficient-?net|convnext|\beffnet|nfnet|\b[12]\.?5?d ?conv",
    "vision-transformer": r"\bvits?\b|swin|dinov?\d|\bmaxvit|\bbeit|segformer", "detector": r"\byolo|faster ?r-?cnn|retinanet|efficientdet|centernet",
    "unet": r"\bu-?net", "bert-family": r"\b(ro|al|xlm-?ro|distil|sci|bio|modern|code)?bert[a]?\b|electra", "deberta": r"deberta",
    "llm": r"\bllms?\b|qwen|llama|mistral|gemma|deepseek|\bgpt-?(oss|4|5)", "tabular-dl": r"\btabm\b|tabnet|ft-?transformer|tabpfn|realmlp|\bnode\b model", "automl": r"autogluon|auto-?ml",
    # practice
    "trust-cv": r"trust(ed|ing)? (in )?(your |my |our |the )?(local )?(cv|validation|cross)|(cv|validation)[^.]{0,40}correlat",
    "group-folds": r"group ?k-?fold|grouped (by|k)|stratified ?group", "time-split": r"time[- ](based )?(series )?split|walk-?forward|out[- ]of[- ]time|purged",
    "adversarial-validation": r"adversarial validation", "leak": r"\bleak(s|age|y)?\b",
    "seeds": r"(different|multiple|several|many|\d+) (random )?seeds?|seed (averag|bagg|ensembl|blend)|\bbagg(ed|ing)\b(?!_)",
    "full-data": r"\b(re-?)?(train|fit)(ed|ing|ted|ting)?\b[^.]{0,40}\b(on|with|using) (the )?(full|whole|entire|all( the| of the)?|100%( of)?( the)?) (available )?(train(ing)?[- ]?)?(data|dataset|set)\b|full[- ]?(data )?(re-?)?(fit|train)|without (a )?validation",
    "stacking": r"\bstack(ing|er|net)\b|stacked (model|ensembl|generali)|meta[- ]?(model|learner)|(second|2nd)[- ](level|layer|stage) (model|stack|learner)|level[- ]?[12] (model|stack)",
    "blend": r"ensembl|blend|weighted average|averag(e|ed|ing) (of )?(the )?(predictions|models|probabilit)", "hill-climbing": r"hill[- ]?climb|forward selection|greedy (ensemble|selection)|caruana",
    "pseudo-label": r"pseudo[- ]?label|self[- ]training|noisy student", "distillation": r"distill",
    "external-data": r"external (data|dataset)|extra data|additional (data|dataset)|outside data", "synthetic-data": r"synthetic|generated (data|samples)|simulat(ed|ion) data",
    "augmentation": r"augment|mix-?up|cut-?mix", "tta": r"\btta\b|test[- ]time aug", "post-processing": r"post-?process|threshold",
    "feature-engineering": r"feature engineering|(new|created?|engineered|generated?|hand-?crafted) features|features (i|we) (created|made|used)", "feature-selection": r"feature selection|select(ed|ing) features|permutation importance|removed? features",
    "target-encoding": r"target[- ]?(mean )?encod|mean encod", "error-analysis": r"error analysis|(look(ed|ing)?|visuali[sz]\w+|inspect\w*|check\w*) (at |through )?(the )?(data|errors|predictions|images|mistakes|samples)",
    "custom-or-auxiliary-loss": r"custom (loss|objective)|focal|auxiliary|\baux (loss|target|head)|multi-?task", "ema-swa": r"\bema\b|\bswa\b|\bawp\b|adversarial weight",
    "relabel": r"relabel|label (noise|cleaning|errors?|correction)|noisy labels?|clean(ed|ing) (the )?labels",
}
RULES = {k: re.compile(v, re.I) for k, v in RULES.items()}
FAILED = re.compile(r"(did ?n.t|did not|does ?n.t|not|never|without|no) (really |seem to |much |any )?(work|help|improv|use|gain|boost|benefit|find|need)|(no success|did ?n.t (do|use|apply)|did not (do|use|apply)|no feature selection|unsuccessful|failed|worse|useless|no (gain|improvement))|(what|things|ideas)( \w+){0,3} (did ?n.t|did not|not) work", re.I)


def clean(text):
    text = re.sub(r"```.*?```", " ", html.unescape(text), flags=re.S)
    text = re.sub(r"</(p|li|h\d|tr|div)>|<br ?/?>", ". ", text, flags=re.I)
    text = re.sub(r"\]\([^)]*\)|https?://\S+|<[^>]+>", " ", text)
    return re.sub(r"[ \t]+", " ", text).strip()


def cut_failures(text):
    """Drop a 'what did not work' list up to the next heading, so its items are not counted as used."""
    return re.sub(r"(?ims)^[#*\s]*[^\n]{0,30}(did ?n.?t|did not|not) (really )?(work|help)[^\n]{0,30}\n.*?(?=^\s*(#|\*\*)|\Z)", "\n", text)


def sentences(text):
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", cut_failures(clean(text))) if s.strip()]


def tag(text, limit=None):
    parts = sentences(text)
    if limit:
        parts = " ".join(parts)[:limit].split(". ")
    good = [s for s in parts if not FAILED.search(s)]
    return {k for k, r in RULES.items() if any(r.search(s) for s in good)}


def load():
    wanted = json.loads((CACHE / "wanted.json").read_text(encoding="utf8"))
    posts = json.loads((CACHE / "posts.json").read_text(encoding="utf8"))
    rows, seen = [], set()
    for w in wanted:
        text = posts.get(w["message"], "")
        key = (w["competition"], w["rank"], w["message"])
        if len(clean(text)) >= 800 and key not in seen:
            seen.add(key)
            rows.append(w | {"text": text})
    return rows
