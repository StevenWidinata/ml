import { SLANG, VOCABULARY, ORDER, type StepKey } from "./sim/clean";
import { TABLE_ORDER, type TableStep } from "./table";

const wrap = (words: string[]) => { const lines: string[] = []; for (const w of words) { const last = lines.at(-1); if (last !== undefined && last.length + w.length < 96) lines[lines.length - 1] = `${last} ${w}`; else lines.push(w); } return lines.join("\n    "); };
/** The ticked text steps as Python. tests/clean-code.test.ts and tests/snippets.py check that both give the same text. */
export function textCode(on: StepKey[]) {
  const has = (k: StepKey) => on.includes(k), body: string[] = [], top: string[] = [];
  const tidy = has("html") || has("links") || has("emoji") || has("stopwords"), words = has("slang") || has("typos") || has("stopwords") || has("endings");
  if (tidy) top.push(`def tidy(t):\n    return re.sub(r" +([.,!?])", r"\\1", re.sub(r"[ \\t\\u00a0]+", " ", t)).strip()`);
  if (has("encoding")) top.push(`def unbreak(m):                                     # UTF-8 that was read as Windows text\n    try: return m[0].encode("cp1252").decode("utf8")\n    except UnicodeError: return m[0]`);
  if (words) top.push(`WORD = re.compile(r"[^\\W_]+(?:'[^\\W\\d_]+)?")\n\ndef like(old, new):                                 # keep the capital letter\n    return new[0].upper() + new[1:] if old[0].isupper() else new`);
  if (has("slang") || has("typos")) top.push(`SLANG = dict(p.split("=") for p in """\n    ${wrap(Object.entries(SLANG).map(([k, v]) => `${k}=${v.replaceAll(" ", "_")}`))}""".split())`);
  if (has("typos") || has("stopwords")) top.push(`STOP = set("""the a an and or but is are was were be been it its this that these those of to in on at for with not
    no nor do does did i you he she we they my your his her our their me him them so very too can will just as from
    by yang di ke dari dan ini itu tidak saya untuk dengan juga ada""".split())`);
  if (has("typos")) top.push(`GOOD = """\n    ${wrap(VOCABULARY)}""".split()
KNOWN = set(GOOD) | STOP | {w for v in SLANG.values() for w in v.split("_")}

def one_edit(a, b):                                 # one letter dropped, added, changed or swapped
    if abs(len(a) - len(b)) > 1 or a == b: return False
    i = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
    x, y = a[i:], b[i:]
    return x[1:] == y or y[1:] == x or x[1:] == y[1:] or (x[:2] == y[:2][::-1] and x[2:] == y[2:])

def repair(m):
    w, low = m[0], m[0].lower()
    if len(low) < 4 or low in KNOWN or re.search(r"\\d", low): return w
    return like(w, next((g for g in GOOD if len(g) > 3 and one_edit(low, g)), w))`);
  const steps: Record<StepKey, string[]> = {
    encoding: ["t = re.sub(r\"[^\\x00-\\x7f]{2,}\", unbreak, t)              # Itâ€™s becomes It’s", "t = unicodedata.normalize(\"NFKC\", t)", "t = t.replace(\"\\u2019\", \"'\").replace(\"\\u2018\", \"'\")"],
    html: ["t = tidy(html.unescape(re.sub(r\"</?[a-zA-Z][^<>]*>\", \" \", t)))"],
    links: ["t = tidy(re.sub(r\"\\S+@\\S+\\.\\w+\", \" \", re.sub(r\"(?i)\\bhttps?://\\S+|\\bwww\\.\\S+\", \" \", t)))"],
    emoji: ["t = re.sub(\"[😀😃😄😁😊🙂😍🥰😻👍👏🎉💯❤]\\ufe0f?\", \" good \", t)", "t = re.sub(\"[😡😠🤬😞😢😭👎💩🤮☹]\\ufe0f?\", \" bad \", t)", "t = tidy(re.sub(\"[\\U0001f000-\\U0001faff\\u2600-\\u27bf]\\ufe0f?\", \" \", t))   # drop the others"],
    lowercase: ["t = t.lower()"],
    repeats: ["t = re.sub(r\"([^\\W\\d_])\\1{2,}\", r\"\\1\", t)                # soooo becomes so", "t = re.sub(r\"([!?.,])\\1+\", r\"\\1\", t)"],
    slang: ["t = WORD.sub(lambda m: like(m[0], SLANG[m[0].lower()].replace(\"_\", \" \")) if m[0].lower() in SLANG else m[0], t)"],
    typos: ["t = WORD.sub(repair, t)"],
    stopwords: ["t = tidy(WORD.sub(lambda m: \"\" if m[0].lower() in STOP else m[0], t))"],
    endings: ["t = WORD.sub(lambda m: re.sub(r\"(?i)(ing|ed|ly|nya|kan|s)$\", \"\", m[0]) if len(m[0]) > 5 else m[0], t)"],
  };
  for (const k of ORDER) if (has(k)) body.push(...steps[k]);
  const imports = ["import re", ...(has("html") ? ["import html"] : []), ...(has("encoding") ? ["import unicodedata"] : [])].sort();
  return `${imports.join("\n")}\n\n${top.length ? `${top.join("\n\n")}\n\n` : ""}def clean(t):\n${body.map((l) => `    ${l}`).join("\n")}${body.length ? "\n" : ""}    return t\n`;
}

/** The ticked table steps as pandas code, for a file that is read as plain text first. */
export function tableCode(on: TableStep[], file = "messy.csv", separator = ",") {
  const has = (k: TableStep) => on.includes(k), numeric = has("outliers") || has("fill") || has("spelling");
  const steps: Record<TableStep, string> = {
    spaces: `t.columns = t.columns.str.strip()\nfor c in t: t[c] = t[c].str.replace(r"\\s+", " ", regex=True).str.strip()`,
    empties: `for c in t: t[c] = t[c].where(filled(t[c]), "")`,
    numbers: `for c in t:                                         # numbers written as text\n    new = t[c].map(number)\n    if filled(t[c]).any() and new[filled(t[c])].notna().mean() >= 0.7: t[c] = new.where(new.notna(), t[c])`,
    spelling: `for c in t:                                         # the most common spelling wins\n    if numeric(t[c]): continue\n    key = t[c].str.lower().str.replace(r"[\\s_-]+", " ", regex=True).str.strip()\n    common = {k: Counter(g).most_common(1)[0][0] for k, g in t[c].groupby(key, sort=False)}\n    t[c] = key.map(common).where(filled(t[c]), t[c])`,
    copies: `t = t.drop_duplicates()`,
    flat: `t = t[[c for c in t if t.loc[filled(t[c]), c].nunique() > 1] or list(t)]`,
    outliers: `for c in t:                                         # far outside the box: treat as unknown\n    if not numeric(t[c]): continue\n    v = pd.to_numeric(t[c], errors="coerce")\n    a, b = v.quantile(0.25), v.quantile(0.75)\n    if v.count() > 3 and b > a: t[c] = t[c].mask((v < a - 3 * (b - a)) | (v > b + 3 * (b - a)), "")`,
    fill: `for c in list(t):\n    if numeric(t[c]) and (t[c] == "").any():\n        t[f"{c}_was_empty"] = (t[c] == "").astype(int)\n        t[c] = t[c].mask(t[c] == "", f"{pd.to_numeric(t[c], errors='coerce').median():.10g}")`,
  };
  const helpers = [
    `EMPTY = {"", "na", "n/a", "nan", "null", "none", "-", "--", "?", "#n/a", "missing", "unknown"}\nfilled = lambda s: ~s.str.strip().str.lower().isin(EMPTY)`,
    ...(numeric ? [`numeric = lambda s: pd.to_numeric(s[filled(s)], errors="coerce").notna().mean() >= 0.7`] : []),
    ...(has("numbers") ? [`\ndef number(v):\n    v = re.sub(r"^(rp|usd|idr|[$€£])\\.?\\s*|\\s*(%|kg|m2|cm|km|usd|idr)$", "", v.strip(), flags=re.I)\n    if re.fullmatch(r"[-+]?\\d{1,3}(,\\d{3})+(\\.\\d+)?", v): v = v.replace(",", "")                       # 1,200,000\n    elif re.fullmatch(r"[-+]?\\d{1,3}((\\.\\d{3})+,\\d+|(\\.\\d{3}){2,})", v): v = v.replace(".", "").replace(",", ".")   # 1.200.000\n    elif re.fullmatch(r"[-+]?\\d+,\\d+", v): v = v.replace(",", ".")                                     # 3,5\n    return v if re.fullmatch(r"[-+]?(\\d+\\.?\\d*|\\.\\d+)(e[-+]?\\d+)?", v, re.I) else None`] : []),
  ];
  const imports = [...(has("numbers") ? ["import re"] : []), ...(has("spelling") ? ["from collections import Counter"] : []), "import pandas as pd"];
  return `${imports.join("\n")}\n\n${helpers.join("\n")}\n\nt = pd.read_csv(${JSON.stringify(file)}${separator === "," ? "" : `, sep=${JSON.stringify(separator)}`}, dtype=str, keep_default_na=False)   # text first, so nothing is guessed\n${TABLE_ORDER.filter(has).map((k) => steps[k]).join("\n")}\nt.to_csv("clean.csv", index=False)\n`;
}
