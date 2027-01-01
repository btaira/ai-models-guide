"""Checks scripts/read_aa.py on a made-up page, offline: python3 -m unittest discover -s tests"""
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import read_aa as R


def page(text, **data):
    """a page that stores its data the way the site does: JSON inside script strings, cut at an awkward place"""
    blob = "x:" + json.dumps(data)
    cut = len(blob) // 2
    return f"<p>{text}</p>" + "".join(f"<script>self.__next_f.push([1,{json.dumps(part)}])</script>" for part in (blob[:cut], blob[cut:]))


def model(slug, name, score, cost, maker="Lab"):
    return dict(release=dict(slug=slug), name=name, modelCreatorName=maker, intelligenceIndex=score, intelligenceIndexCostPerTask=cost, deprecated=False)


def agent(name, label, score, cost, router=False, off=False):
    return dict(agentName=name, display=dict(agent=name, model=label), agentCreator=dict(name="Maker"), indexScore=score, mean=dict(costUsd=cost), isRouter=router, isUnavailable=off)


class ReadAA(unittest.TestCase):
    def test_models(self):
        rows = [model("a", "A (Max, Default Fallback)", 60.04, 10.123), model("a", "A (Low)", 50, 1), model("a", "A (Medium)", 49, 2), model("b", "B", 40, 0.09319), model("c", "C", 30, None), model("d", "D", None, 1)]
        got = R.models(page("Intelligence Index v5.1.1 and Intelligence Index v5.1.1, up from Intelligence Index v5.1", initialModels=rows))
        self.assertEqual(got["index"], "v5.1.1")
        # one row per model at its top setting, plus a lower setting only where it is on the Pareto line
        self.assertEqual(got["rows"], [["A (Max)", "Lab", 60.04, 10.12, 1], ["A (Low)", "Lab", 50, 1, 0], ["B", "Lab", 40, 0.0932, 1], ["C", "Lab", 30, None, 1]])

    def test_agents(self):
        same = [agent("Codex", "Luna (Max)", 0.2589, 0.1922), agent("Pi", "Luna (Max)", 0.212, 0.1137)]
        every = [agent("Codex", "Astra (Max)", 0.55, 6.2), agent("Codex", "Luna (Max)", 0.2589, 0.19), agent("Mix", "Two models", 0.6, 9, router=True), agent("Gone", "X", 0.6, 9, off=True), "$6c:rows:0"]
        got = R.agents(page("Coding Agent Index v2.1", first=dict(rows=[agent("Claude Code", "Opus (Max, Default Fallback)", 0.598, 10.92)]), benchmarkRows=every, comparisons=[dict(modelName="Luna (Max)", rows=same)]))
        self.assertEqual(got["index"], "v2.1")
        self.assertEqual([s["t"] for s in got["sets"]], ["Luna (Max)", R.BEST])
        self.assertEqual(got["sets"][0]["rows"], [["Codex", "Maker", 25.89, 0.1922, "Luna (Max)"], ["Pi", "Maker", 21.2, 0.1137, "Luna (Max)"]])
        self.assertEqual(got["sets"][1]["rows"], [["Claude Code", "Maker", 59.8, 10.92, "Opus (Max)"], ["Codex", "Maker", 55, 6.2, "Astra (Max)"]])

    def test_a_changed_page_stops_instead_of_guessing(self):
        with self.assertRaises(R.Changed):
            R.models("<p>Intelligence Index v6</p>")
        with self.assertRaises(R.Changed):
            R.agents(page("no version here", comparisons=[], benchmarkRows=[], rows=[agent("A", "B", 0.5, 1)]))

    def test_a_shrunken_table_is_refused(self):
        full = dict(models=dict(index="v5.1.1", rows=[["m", "L", 50, 1, 1]] * 40), agents=dict(index="v2.1", sets=[dict(t="a", rows=[["x", "L", 20, 1, "m"]] * 12)] * 2))
        small = json.loads(json.dumps(full))
        small["models"]["rows"] = small["models"]["rows"][:20]
        R.sane(full, full)
        with self.assertRaises(R.Changed):
            R.sane(small, full)


if __name__ == "__main__":
    unittest.main()
