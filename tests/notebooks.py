"""Runs every notebook the way a reader would: next to the files of its practice case. Usage: python tests/notebooks.py [name ...]
The transformer runs on a tiny untrained model, because the real one needs a GPU. That checks the code, not the score."""
import os, shutil, subprocess, sys, time
from pathlib import Path
import pandas as pd
SOURCE, OUT = Path("data/notebooks"), Path("test-output/notebooks")
CASE = {"tabular": "churn", "text": "reviews", "transformer": "reviews", "images": "images", "forecast": "sales", "ensemble": None}

def tiny(folder):
    """A two-layer BERT with a word list made from the reviews. Nothing is downloaded."""
    from transformers import BertConfig, BertForSequenceClassification, BertTokenizerFast
    words = pd.read_csv("data/cases/reviews/train.csv").text.str.lower().str.findall(r"\w+|[^\w\s]").explode().value_counts().index[:3000]
    folder.mkdir(parents=True, exist_ok=True); (folder / "vocab.txt").write_text("\n".join(["[PAD]", "[UNK]", "[CLS]", "[SEP]", "[MASK]", *words]), encoding="utf8")
    tok = BertTokenizerFast(str(folder / "vocab.txt")); tok.save_pretrained(folder)
    BertForSequenceClassification(BertConfig(vocab_size=len(tok), hidden_size=32, num_hidden_layers=2, num_attention_heads=2, intermediate_size=64)).save_pretrained(folder)

bad = 0
for name in sys.argv[1:] or CASE:
    d = OUT / name; case = CASE[name]; env = os.environ | {"PYTHONUTF8": "1", "OMP_NUM_THREADS": "1"}
    if name == "ensemble":
        d = OUT / "tabular"   # reads what the table notebook saved
    else:
        shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True)
        for f in ("train.csv", "test.csv"): shutil.copy(f"data/cases/{case}/{f}", d)
    if name == "transformer":
        tiny(OUT / "tiny"); env |= {"MODEL": str((OUT / "tiny").resolve()), "ROWS": "400", "FOLDS": "2"}
    t = time.time(); r = subprocess.run([sys.executable, str((SOURCE / f"{name}.py").resolve())], cwd=d, env=env, capture_output=True, text=True, encoding="utf8", timeout=500)
    made = sorted(f.name for f in d.glob("*.csv")); bad += r.returncode != 0
    print(f"{'FAIL' if r.returncode else 'PASS'} {name} {time.time() - t:.0f}s", made); print("   " + (r.stderr[-1500:] if r.returncode else r.stdout).strip().replace("\n", "\n   "), flush=True)
sys.exit(bad > 0)
