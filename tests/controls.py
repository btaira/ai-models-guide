"""Clicks every control on the page. Needs Playwright and Chrome: python3 tests/controls.py

What the rankings decide is worked out here from src/boards.json, so a new leader is not a failure. What the model list
decides is written out by hand, because the weekly refresh never changes it."""
import datetime as dt
import json
import os
import re
import sys
from pathlib import Path

from playwright.sync_api import Error, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PAGE, HTML = (ROOT / "index.html").as_uri(), (ROOT / "index.html").read_text(encoding="utf8")
RANK = json.loads((ROOT / "src/boards.json").read_text(encoding="utf8"))
READ, CARDS = RANK["read"], [(s["name"].replace(" (SEAL)", ""), c) for s in RANK["sources"] for c in s["cards"]]
os.chdir(ROOT / "src"), sys.path.insert(0, ".")
import data as D  # the model list and its name matching; plain Python, no painter needed

LISTED = {m["n"]: m for m in D.models}
ALSO = "Also in this top 5 but not in the list: "


def expected(rows, cap=None, open_only=False):
    """(names, note) the picker must show for one ranking: its order, listed models only, filters, first three"""
    listed = [LISTED[D.base(n)] for n, _ in rows if D.base(n) in LISTED]
    fit = [m["n"] for m in listed if (cap is None or (m["c"] is not None and m["c"] <= cap)) and (not open_only or m["acc"].startswith("Open"))]
    skipped = [f"{n}, {v:g}%" for n, v in rows if D.base(n) not in LISTED]
    return fit[:3], ALSO + "; ".join(skipped) + "." if skipped else ""


def gdpx(title):
    return next(c["rows"] for s, c in CARDS if s == "SemiAnalysis GDPx" and c["t"] == title)


def doctored(edit, js=("", "")):
    """the built page with its embedded data changed by edit(data), and one piece of script swapped"""
    head, blob, tail = re.split(r"^const DATA=(.*);$", HTML, maxsplit=1, flags=re.M)
    data = json.loads(blob)
    edit(data)
    if js[0]:
        assert tail.count(js[0]) == 1, js
        tail = tail.replace(*js)
    blob = json.dumps(data).replace("</", "<\\/")
    return f"{head}const DATA={blob};{tail}"


with sync_playwright() as p:
    try:
        b = p.chromium.launch(channel="chrome", args=["--no-sandbox"])
    except Error:
        b = p.chromium.launch(args=["--no-sandbox"])  # no Google Chrome here: use Playwright's own Chromium
    print("browser:", b.browser_type.name, b.version)
    g = b.new_page(viewport={"width": 1280, "height": 900})
    err = []
    g.on("pageerror", lambda e: err.append(str(e)))
    g.goto(PAGE), g.wait_for_timeout(500)
    names = lambda: g.eval_on_selector_all("#picks .nm", "e=>e.map(x=>x.textContent)")

    def check(rule, want, note=None):
        g.check(f"#rule-{rule}", force=True)
        assert names() == want, (rule, names(), "expected", want)
        assert note is None or g.inner_text("#skip") == note, (rule, g.inner_text("#skip"), "expected", note)

    def load(html):
        g.unroute_all(), g.route("http://page.test/", lambda r: r.fulfill(body=html, content_type="text/html"))
        g.goto("http://page.test/"), g.wait_for_timeout(300)

    # Pick: priorities set by the model list
    for rule, want in {
        "best": ["Claude Opus 5.6", "Claude Fable 5.2", "GPT-6.3 Astra"],
        "value": ["GPT-6.2 Sol", "Grok 5", "Gemini 4 Hydrogen"],
        "quick": ["Grok 5", "GPT-6.2 Sol", "Gemini 4 Helium"],
        "home": ["Mistral 5 Nano", "Muse Glimmer 1.5", "Qwen4 35B-A3B"],
        "open": ["Kimi K3.1 Pro", "Ling-3.3-flash", "DeepSeek V4.1 Flash 1214"],
        "mit": ["Ling-3.3-flash", "DeepSeek V4.1 Flash 1214", "Muse Glimmer 1.5"],
        "data": ["OLMo 3.1 32B Instruct", "Apertus 1.5 70B"],
    }.items():
        check(rule, want, "")
    # A model that only invited teams can use says so wherever it is suggested
    check("quick", ["Grok 5", "GPT-6.2 Sol", "Gemini 4 Helium"])
    tags = g.eval_on_selector_all("#picks li", "e=>e.map(x=>x.querySelector('.beta')?.textContent)")
    assert tags == ["Invited beta only", None, None], tags
    # Pick: priorities set by this week's rankings
    for rule, title in {"code": "Software engineering", "hw": "Hardware design"}.items():
        check(rule, *expected(gdpx(title)))
        print(title, "picks:", names(), "|", g.inner_text("#skip") or "no note")
    # Filters
    g.select_option("#cap", "5"), check("best", ["Grok 5", "Gemini 4 Helium", "GPT-6.2 Sol"])
    g.check("#openonly"), check("best", ["Kimi K3.1 Pro", "Ling-3.3-flash", "DeepSeek V4.1 Flash 1214"])
    want = expected(gdpx("Software engineering"), 5, True)[0]
    check("code", want)
    assert want or "Nothing fits" in g.inner_text("#picks")
    print("coding, open weights, up to $5:", want or g.inner_text("#picks"))

    # Compare
    g.click("[data-sort=c]"), g.wait_for_timeout(50)
    first = lambda: g.inner_text("#grid tbody tr:first-child th")
    assert "Ember" in first(), first()
    g.click("[data-sort=c]")
    assert "Fable" in first(), first()
    g.fill("#find", "meta")
    assert g.locator("#grid tbody tr").count() == 3, g.inner_text("#shown")
    g.fill("#find", "")

    # Hugging Face cards: in the table for every model that has one, and on the model's own card
    cards = {m["n"]: m["hf"] for m in D.models if "hf" in m}
    shown = g.eval_on_selector_all("#grid tbody tr", "e=>e.map(r=>[r.querySelector('.nm').textContent,r.querySelector('a.hf')?.href]).filter(x=>x[1])")
    assert dict(shown) == cards, (shown, "expected", cards)
    for m in D.models:
        g.select_option("#who", m["n"])
        link = g.locator("#card a.hf")
        if m["n"] in cards:
            assert link.get_attribute("href") == cards[m["n"]], m["n"]
        else:
            assert link.count() == 0 and "No Hugging Face card" in g.inner_text("#card"), m["n"]
    assert g.locator("#local a.hf").get_attribute("href") == "https://huggingface.co/openai/gpt-oss-120b"
    print(len(cards), "Hugging Face cards linked")

    # One model: each section keeps its own date, so each is checked on its own
    g.click('#grid [data-model="Grok 4.7"]'), g.wait_for_timeout(700)
    assert g.input_value("#who") == "Grok 4.7" and "Beaten" in g.inner_text("#card")
    day = dt.datetime.strptime(re.search(r"prices read (\w+ \d+, \d{4})", g.inner_text(".vb-date")).group(1), "%B %d, %Y")
    for model, rating in {"Gemini 4 Helium": "Categories only", "GPT-6.2 Sol": "Minimal disclosure", "Kimi K3.1 Pro": "Categories only, unconfirmed", "Qwen4 Max": "Minimal disclosure, unconfirmed", "Claude Opus 5.6": "Categories only", "Grok 5": "Minimal disclosure, unconfirmed"}.items():
        g.select_option("#who", model)
        costs, places, learned = (g.locator("#card > div").nth(i) for i in range(3))
        last = lambda part: part.locator("p.on").last.inner_text()
        assert last(costs) == ("Read Jan 1, 2027" if model == "Grok 5" else f"Read {day:%b} {day.day}, {day.year}"), (model, last(costs))
        assert last(places) == f"Read {READ}. Includes cost, speed and usage boards.", (model, last(places))
        assert last(learned) == f"Read {LISTED[model]['ev']['read']}", (model, last(learned))
        assert learned.locator(".bb").inner_text() == rating, model
    sunday = dt.datetime.strptime(READ, "%b %d, %Y") + dt.timedelta(days=1)
    while f"{sunday:%A}" != "Sunday":
        sunday += dt.timedelta(days=1)
    assert g.inner_text(".vb-fresh") == f"Next: rankings refresh on Sunday, {sunday:%B} {sunday.day}, {sunday.year}", g.inner_text(".vb-fresh")
    assert g.locator("#ages tr", has=g.locator("th", has_text=re.compile("^Rankings$"))).locator("td").last.inner_text() == READ
    print("rankings read", READ, "|", g.inner_text(".vb-fresh"))

    # Leaderboards: every card, and a marker on each one whose order changed in this refresh
    def tabs():
        shown, marked = [], []
        for i in range(g.locator("#srcs input").count()):
            g.check(f"#src-{i}", force=True)
            shown += g.locator("#cards article h3").all_inner_texts()
            marked += g.locator("#cards article", has=g.locator(".moved")).locator("h3").all_inner_texts()
        return shown, marked

    shown, marked = tabs()
    assert shown == [c["t"] for _, c in CARDS], "cards on the tabs"
    assert f"{len(shown)} rankings from" in g.inner_text("#boards")
    moved = [(s, c["t"]) for s, c in CARDS if c["upd"] == READ]
    assert marked == [t for _, t in moved], (marked, "expected", moved)
    if moved:
        line = g.inner_text("#moved").replace("\xa0", " ")
        assert line.startswith(f"{len(moved)} of {len(CARDS)} rankings changed order"), line
        for s in {s for s, _ in moved}:
            assert f"{s} {sum(x == s for x, _ in moved)}" in line, (s, line)
    else:
        assert g.locator("#moved").is_hidden()
    print("changed order:", g.inner_text("#moved") if moved else "none")

    # The two cost charts: every point drawn, every main one named, no name on top of another or cut off, credit inside
    AA = json.loads((ROOT / "src/aa.json").read_text(encoding="utf8"))
    boxes = """i=>[...document.querySelectorAll('#'+i+' text.nm-l')].map(e=>{const b=e.getBBox();return [e.textContent,b.x,b.y+b.height*.22,b.x+b.width,b.y+b.height*.8]})"""

    def chart(i, want, index):
        names = g.evaluate(boxes, i)
        assert sorted(n[0] for n in names) == sorted(want), (i, set(want) ^ {n[0] for n in names})
        w, h = map(float, g.get_attribute(f"#{i}", "viewBox").split()[2:])
        assert all(a >= 0 and b >= 0 and c <= w and d <= h for _, a, b, c, d in names), (i, "name cut off")
        hits = [(a[0], b[0]) for k, a in enumerate(names) for b in names[k + 1:] if a[1] < b[3] and b[1] < a[3] and a[2] < b[4] and b[2] < a[4]]
        assert not hits, (i, g.viewport_size, "names overlap", hits)
        text = g.text_content(f"#{i}")
        assert "Source: Artificial Analysis" in text and index in text and AA["read"] in text and "Cost per Task (USD, Log Scale)" in text, text[:300]

    def apart(i, pick):
        """no two names in a chart touch"""
        found = g.evaluate("""([i,q])=>[...document.querySelectorAll('#'+i+' '+q)].map(e=>{const b=e.getBBox();return [e.textContent,b.x,b.y+b.height*.22,b.x+b.width,b.y+b.height*.8]})""", [i, pick])
        hits = [(a[0], b[0]) for k, a in enumerate(found) for b in found[k + 1:] if a[1] < b[3] and b[1] < a[3] and a[2] < b[4] and b[2] < a[4]]
        assert found and not hits, (i, g.viewport_size, "names overlap", hits)

    rows = AA["models"]["rows"]
    plotted = [r for r in rows if r[4] and r[3]]
    for width in (1280, 820, 390):
        g.set_viewport_size({"width": width, "height": 844}), g.wait_for_timeout(300)
        named = g.locator("#plot text.nm-l").all_text_contents()
        assert all(any(m["n"].endswith(n) for n in named) for m in D.models if m["front"]), (width, "a best buy has no name", named)
        apart("plot", ".tx text")
        chart("map", [r[0] for r in plotted], "Artificial Analysis Intelligence Index " + AA["models"]["index"])
        assert g.locator("#map path.dot").count() == len(plotted), "one dot a model"
        for k, s in enumerate(AA["agents"]["sets"]):
            g.check(f"#set-{k}", force=True)
            chart("agents", [r[0] if k < len(AA["agents"]["sets"]) - 1 else f"{r[0]}: {r[4]}" for r in s["rows"]], "Artificial Analysis Coding Agent Index " + AA["agents"]["index"])
            assert g.locator("#agentlist tbody tr").count() == len(s["rows"])
        assert g.evaluate("document.documentElement.scrollWidth") <= width, (width, "sideways scroll")
    g.set_viewport_size({"width": 1280, "height": 900})
    assert g.locator("#maplist tbody tr").count() == len(rows)
    for r in rows:
        if r[4] and not r[3]:
            assert r[0] in g.text_content("#maplost"), (r[0], "is not plotted and the page does not say so")
    print(len(plotted), "models and", sum(len(s["rows"]) for s in AA["agents"]["sets"]), "agent runs charted |", g.inner_text("#mapkey"), "|", g.inner_text("#agentkey"))

    # Cloud or ZBook
    assert g.input_value("#price") == "4200"
    print("default:", g.inner_text("#verdict"))
    g.fill("#tout", "20"), print("20M out:", g.inner_text("#verdict"))
    for box, v in (("#tin", "0"), ("#tout", "0"), ("#price", "")):
        g.fill(box, v)
    assert "NaN" not in g.inner_text("#bill") and "Infinity" not in g.inner_text("#bill")

    # Phone and desktop: source news can be opened and read, and the podium labels fit
    for width in (1280, 390):
        g.set_viewport_size({"width": width, "height": 844}), g.goto(PAGE), g.wait_for_timeout(300)
        for i, s in enumerate(RANK["sources"]):
            g.check(f"#src-{i}", force=True)
            intro, _, news = s["desc"].partition(". ")
            assert intro in g.inner_text("#srcd"), s["name"]
            if news:
                assert news not in g.inner_text("#srcd"), (s["name"], "should start closed")
                g.click("#srcd summary")
                text = g.locator("#srcd details p")
                assert text.inner_text() == news, s["name"]
                box = text.bounding_box()
                assert box["x"] >= 0 and box["x"] + box["width"] <= width, (s["name"], width, box)
        assert g.evaluate("document.documentElement.scrollWidth") <= width, (width, "sideways scroll")
        fair = g.locator("#fair").bounding_box()
        lines = {}  # the podium names sit under the pumpkins, on one line or two
        for x in g.locator("#fair .tx > text.b").all():
            lines.setdefault(x.get_attribute("y"), []).append(x.bounding_box())
        assert len(next(iter(lines.values()))) == 3, lines
        for boxes in lines.values():
            assert all(k["x"] >= fair["x"] and k["x"] + k["width"] <= fair["x"] + fair["width"] for k in boxes), (width, "podium name cut off", boxes)
            assert all(k["x"] + k["width"] + 3 <= n["x"] for k, n in zip(boxes, boxes[1:])), (width, "podium names touch", boxes)
    print("source news and podium labels ok at 1280 and 390 px")

    # Made-up rankings with answers written by hand, so a broken picker cannot supply its own answer
    g.set_viewport_size({"width": 1280, "height": 900})
    top5 = [["GPT-Ada", 60.5, ""], ["GPT-6.3 Astra", 44.1, "GPT-6.3 Astra"], ["Claude Opus 5.6", 43.9, "Claude Opus 5.6"], ["Model X", 30, ""], ["Claude Sonnet 5.6", 28.5, "Claude Sonnet 5.6"]]

    def hardware(rows):
        def edit(d):
            next(c for b in d["boards"] for c in b["cards"] if c["t"] == "Hardware design")["rows"] = rows
        return edit

    note = ALSO + "GPT-Ada, 60.5%; Model X, 30%."
    load(doctored(hardware(top5)))
    check("hw", ["GPT-6.3 Astra", "Claude Opus 5.6", "Claude Sonnet 5.6"], note)  # unlisted winner, order kept
    g.select_option("#cap", "10"), check("hw", ["GPT-6.3 Astra", "Claude Sonnet 5.6"], note)  # Opus costs $11.54
    g.check("#openonly"), check("hw", [], note)
    assert "Nothing fits" in g.inner_text("#picks")
    load(doctored(hardware(top5[:2])))
    check("hw", ["GPT-6.3 Astra"], ALSO + "GPT-Ada, 60.5%.")  # fewer than three to show
    load(doctored(hardware(top5), ("r.list().filter(", "r.list().reverse().filter(")))
    try:
        check("hw", ["GPT-6.3 Astra", "Claude Opus 5.6", "Claude Sonnet 5.6"])
    except AssertionError:
        print("made-up rankings ok; a reversed picker is caught")
    else:
        sys.exit("a reversed picker was not caught")

    # A refresh in which nothing moved: no markers and no summary
    def still(d):
        for b in d["boards"]:
            for c in b["cards"]:
                c["upd"] = "≤ Nov 30, 2026"

    load(doctored(still))
    assert tabs()[1] == [] and g.locator("#moved").is_hidden(), "summary must hide when nothing changed"

    assert not err, err
    print(len(shown), "rankings, no script errors")
