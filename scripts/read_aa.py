"""Reads two Artificial Analysis pages into src/aa.json for the two cost charts: python3 scripts/read_aa.py
Keeps only what the charts plot: name, maker, index score and cost per task. If a page no longer looks as expected it
stops and leaves the last file, with its own date, in place.
Their rules for rebuilt charts: https://artificialanalysis.ai/brand-kit (values unaltered, metric names and version
kept, credit inside the chart, no bulk copy of the data)."""
import datetime as dt
import json
import re
import sys
import urllib.request
from collections import Counter
from pathlib import Path
from zoneinfo import ZoneInfo

OUT = Path(__file__).resolve().parents[1] / "src/aa.json"
MODELS, AGENTS = "https://artificialanalysis.ai/leaderboards/models", "https://artificialanalysis.ai/agents/coding-agents"
BEST = "Each agent’s best model"


class Changed(Exception):
    """the page is not built the way this script expects"""


def payload(html):
    return "".join(json.loads(s) for s in re.findall(r'self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)', html))


def lists(data, key):
    """every JSON list stored under key"""
    found = [json.JSONDecoder().raw_decode(data[m.end() - 1:])[0] for m in re.finditer(f'"{key}":\\s*\\[', data)]
    if not found:
        raise Changed(f"no {key} in the page")
    return found


def version(html, name):
    seen = Counter(re.findall(rf"{name} (v\d+(?:\.\d+)*)", html))
    if not seen:
        raise Changed(f"no version number for {name}")
    return seen.most_common(1)[0][0]


def clean(name):
    return name.replace(", Default Fallback", "")


def cost(v):
    return None if v is None else float(f"{v:.4g}") if v >= 1 else float(f"{v:.3g}") if v < 0.1 else round(v, 4)


def models(html):
    rows = [r for r in lists(payload(html), "initialModels")[0] if r.get("intelligenceIndex") is not None and not r.get("deprecated")]
    rows.sort(key=lambda r: -r["intelligenceIndex"])
    top = {}
    for r in rows:
        top.setdefault(r["release"]["slug"], r)  # a model's highest-scoring setting
    line, high = [], -1
    for r in sorted((r for r in rows if r.get("intelligenceIndexCostPerTask")), key=lambda r: (r["intelligenceIndexCostPerTask"], -r["intelligenceIndex"])):
        if r["intelligenceIndex"] > high:  # nothing cheaper scores as high
            high = r["intelligenceIndex"]
            line.append(r)
    keep = [r for r in rows if r is top[r["release"]["slug"]] or any(r is x for x in line)]
    return dict(index=version(html, "Intelligence Index"), url=MODELS,
                rows=[[clean(r["name"]), r["modelCreatorName"], round(r["intelligenceIndex"], 2), cost(r.get("intelligenceIndexCostPerTask")), int(r is top[r["release"]["slug"]])] for r in keep])


def agents(html):
    data = payload(html)
    row = lambda r: [r["display"]["agent"], r["agentCreator"]["name"], round(100 * r["indexScore"], 2), cost(r["mean"]["costUsd"]), clean(r["display"]["model"])]
    sets = [dict(t=clean(c["modelName"]), rows=[row(r) for r in sorted(c["rows"], key=lambda r: -r["indexScore"])]) for c in lists(data, "comparisons")[0]]
    # the main benchmark: its nine highlighted rows are stored first, the rest under benchmarkRows
    every = [r for r in lists(data, "rows")[0] + lists(data, "benchmarkRows")[0] if isinstance(r, dict) and "indexScore" in r]
    best = {}
    for r in sorted(every, key=lambda r: -r["indexScore"]):  # one model, not a router that mixes several, and on offer
        if not r["isRouter"] and not r["isUnavailable"] and r["mean"].get("costUsd"):
            best.setdefault(r["display"]["agent"].lower(), r)
    return dict(index=version(html, "Coding Agent Index"), url=AGENTS, sets=[*sets, dict(t=BEST, rows=[row(r) for r in best.values()])])


def sane(new, old=None):
    for part, rows, floor in [("models", new["models"]["rows"], 30)] + [(s["t"], s["rows"], 8) for s in new["agents"]["sets"]]:
        if len(rows) < floor or not all(0 < r[2] < 100 and (r[3] is None or 0 <= r[3] < 500) for r in rows):
            raise Changed(f"{part}: only {len(rows)} rows, or a figure out of range")
    if old and len(new["models"]["rows"]) < 0.75 * len(old["models"]["rows"]):
        raise Changed(f"only {len(new['models']['rows'])} models, {len(old['models']['rows'])} last time")
    if len(new["agents"]["sets"]) < 2:
        raise Changed("no comparison of agents on one model")


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (ai-models-guide weekly read)"}), timeout=60) as r:
        return r.read().decode("utf-8")


if __name__ == "__main__":
    old = json.loads(OUT.read_text(encoding="utf8")) if OUT.exists() else None
    try:
        new = dict(read="", models=models(get(MODELS)), agents=agents(get(AGENTS)))
        sane(new, old)
    except (Changed, OSError, KeyError, ValueError) as e:
        sys.exit(f"NOT UPDATED, {OUT.name} keeps its last reading: {type(e).__name__}: {e}")
    now = dt.datetime.now(ZoneInfo("America/Los_Angeles"))
    new["read"] = f"{now:%b} {now.day}, {now.year}"
    OUT.write_text(json.dumps(new, ensure_ascii=False, indent=1).replace("\n    ", " ").replace("\n   ]", " ]").replace("\n     ", " ") + "\n", encoding="utf8")
    was = {r[0]: r[2:4] for r in old["models"]["rows"]} if old else {}
    names = {r[0] for r in new["models"]["rows"]}
    print(f"{OUT.name}: {len(names)} model settings on Intelligence Index {new['models']['index']}; " + ", ".join(f"{s['t']} {len(s['rows'])}" for s in new["agents"]["sets"]) + f" on Coding Agent Index {new['agents']['index']}")
    if old:
        print("new:", ", ".join(sorted(names - was.keys())) or "none", "| gone:", ", ".join(sorted(was.keys() - names)) or "none")
        for r in new["models"]["rows"]:
            if r[0] in was and was[r[0]] != r[2:4]:
                print(f"  {r[0]}: {was[r[0]]} -> {r[2:4]}")
        for part in ("models", "agents"):
            if old[part]["index"] != new[part]["index"]:
                print(f"CHECK: the {part} index went from {old[part]['index']} to {new[part]['index']}; scores are not comparable with last week")
