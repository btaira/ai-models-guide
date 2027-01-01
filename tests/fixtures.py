"""Rehearses ranking changes in throwaway copies: a stale page must fail and a rebuilt one must pass.
Run it after changing the build, the tests or the drawings: PYTHONPATH=PATH_TO_SKILL/scripts python3 tests/fixtures.py"""
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NODE, CONTROLS = ["node", "--test", "tests/site.test.mjs"], [sys.executable, "tests/controls.py"]


def card(d, title, source=""):
    return next(c for s in d["sources"] if source in s["name"] for c in s["cards"] if c["t"] == title)


def score(d):
    card(d, "Intelligence Index")["rows"][0][1] += 1


def swap(d):
    r = card(d, "Intelligence Index")["rows"]
    r[0], r[1] = r[1], r[0]


def hardware(d):  # the change that broke the old test: Opus falls just behind Astra
    r = card(d, "Hardware design")["rows"]
    next(x for x in r if x[0].startswith("Claude Opus 5.6"))[1] = 43.9
    r.sort(key=lambda x: -x[1])


def open_coder(d):  # an open model under $5 reaches the coding board, so the filtered list is no longer empty
    card(d, "Software engineering")["rows"][4] = ["DeepSeek V4.1 Flash 1214 (Max)", 20]


def sunday(d):
    d["read"] = "Jan 3, 2027"
    for c in (card(d, "Intelligence Index"), card(d, "Overall", "Oossa")):
        c["rows"][3], c["rows"][4] = c["rows"][4], c["rows"][3]
        c["upd"] = d["read"]


def nothing_moved(d):
    d["read"] = "Jan 3, 2027"


def one_fewer(d):
    card(d, "DistressBench")["tally"] = False


def long_names(d):  # names too wide for one line under a pumpkin
    names = ["GPT-6.3 Astra (Max)", "Kimi K3.1 Pro", "Mistral 5 Nano (Max)"]
    skill = [c for s in d["sources"] for c in s["cards"] if c.get("tally") is not False]
    for k, c in enumerate(skill):
        c["rows"][0][0] = names[0 if k < 11 else 1 if k < 20 else 2]


def run(folder, command):
    done = subprocess.run(command, cwd=folder, capture_output=True, text=True)
    return done.returncode == 0, (done.stdout + done.stderr).strip()


# name, edit, must the page fail before it is rebuilt?
CASES = [("a score", score, True), ("the row order", swap, True), ("Opus behind Astra on hardware", hardware, True), ("an open model on the coding board", open_coder, True),
         ("a Sunday refresh", sunday, True), ("a refresh where nothing moved", nothing_moved, True), ("one skill board fewer", one_fewer, True), ("long podium names", long_names, True)]
bad = 0
for name, edit, stale in CASES:
    with tempfile.TemporaryDirectory() as t:
        copy = Path(t) / "site"
        shutil.copytree(ROOT, copy, ignore=shutil.ignore_patterns(".git", "__pycache__"))
        file = copy / "src/boards.json"
        d = json.loads(file.read_text(encoding="utf8"))
        edit(d)
        file.write_text(json.dumps(d, indent=1, ensure_ascii=False), encoding="utf8")
        before = run(copy, NODE)[0]
        built, log = run(copy / "src", [sys.executable, "build.py"])
        if not built:
            sys.exit(log)
        results = {"old page": before != stale, "node": run(copy, NODE), "controls": run(copy, CONTROLS)}
        ok = results["old page"] and results["node"][0] and results["controls"][0]
        bad += not ok
        print("ok  " if ok else "FAIL", name, "| old page", "passed" if before else "failed", "| rebuilt: node", "passed," if results["node"][0] else "FAILED,", "controls", "passed" if results["controls"][0] else "FAILED")
        for key in ("node", "controls"):
            if not results[key][0]:
                print("    ", "\n     ".join(x[:400] for x in results[key][1].split("\n") if re.search("^not ok|Error", x)))
        if name in ("a Sunday refresh", "a refresh where nothing moved"):
            print("    ", "\n     ".join(x for x in results["controls"][1].split("\n") if x.startswith(("rankings read", "changed order"))))
sys.exit(1 if bad else 0)
