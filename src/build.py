"""Builds ../index.html: page_kit shell + data.py + four painted drawings. See the README for how to run it."""
VERSION = "v3.1"
import datetime as dt
import json
import re
from collections import Counter

import art
import data as D
import page_kit as pk

M = {m["n"]: m for m in D.models}
short = {"Muse Ember 1.1": "Ember", "GPT-6.2 Sol": "Sol", "GPT-6.3 Astra": "Astra", "Claude Opus 5.6": "Opus", "Claude Fable 5.2": "Fable"}
scored = [m for m in D.models if m["s"] is not None]
best = [m for m in scored if m["front"]]
opus, fable, sol = M["Claude Opus 5.6"], M["Claude Fable 5.2"], M["GPT-6.2 Sol"]
times = fable["c"] / opus["c"]
point = (opus["c"] - sol["c"]) / (opus["s"] - sol["s"])
assert (len(D.models), len(scored)) == (28, 26) and round(times, 1) == 2.8 and round(point * 100) == 95
tr = {k: sum(m["tr"] == k for m in D.models) for k in ("Full corpus", "Partly published", "Categories only", "Minimal disclosure", "Not reviewed")}
cards = [c for x in D.boards for c in x["cards"]]
skill = sum(c["skill"] for c in cards)
low = sum(int(re.sub(r"\D", "", c["conf"])) < 80 for c in cards)
ada = sum(D.base(c["rows"][0][0]) == "GPT-Ada" for c in cards)
read = dt.datetime.strptime(D.READ, "%b %d, %Y")
sunday = read + dt.timedelta(days=6 - read.weekday() or 7)  # the weekly rankings refresh runs on Sundays
unsure = [m["n"] for m in D.models if m["q"]]
priced = [m for m in D.models if m["i"] is not None]
todo = [m["n"] for m in D.models if m["tr"] == "Not reviewed"]
new = sum(m["n"] in D.NEW for m in D.models)
assert len(todo) == 2 and len(unsure) == 7 and len(priced) == 20 and new == 15
N, NS = len(D.models), len(scored)

arts = [
    art.garden([(short[n], M[n]["s"], M[n]["c"]) for n in short]),
    art.fair([(re.sub("^(Claude|Gemini 4|Muse) ", "", n), k) for n, k in D.top[:3]], skill),
    art.bed([("Mistral 5 Nano", D.HOME["Mistral 5 Nano"][0]), ("Glimmer", D.HOME["Muse Glimmer 1.5"][0])]),
    art.seeds([(tr["Full corpus"], "full", "corpus", 3), (tr["Partly published"], "partly", "published", 4), (tr["Categories only"], "categories", "only", 2), (tr["Minimal disclosure"], "minimal", "detail", 1)]),
]
svg = {a.id: a.out() for a in arts}
ref = pk.ref
OLD = "https://btaira.github.io/ai-models-guide/v1.3.html"


def sec(i, body, color, span=12):
    return pk.panel(body, color, span).replace("<section ", f'<section id="{i}" ', 1)


pick = pk.heading("Pick by What Matters Most", "What Matters Most") + """
<fieldset class="chips"><legend>I care most about</legend><div id="presets"></div></fieldset>
<div class="opts"><label for="cap">Spend at most <select id="cap"><option value="">any amount</option><option value="2">$2 a task</option><option value="5">$5 a task</option><option value="10">$10 a task</option><option value="15">$15 a task</option></select></label>
<label class="tick"><input type="checkbox" id="openonly"> Open weights only</label></div>
<p id="why" class="why" aria-live="polite"></p><ol id="picks" class="picks"></ol><p id="skip" class="small"></p>"""

# models this guide does not list that would be best buys, strongest first
missed = "".join(f"""<p class="changes"><b>Not in this guide yet:</b> {" and ".join(f'{pk.esc(x["n"])} ({x["s"]} at ${x["c"]:.2f} a task)' for x in D.MISSED[:2])}{" are best buys" if len(D.MISSED) > 1 else " is a best buy"} too.{ref(14)}</p>""" for _ in D.MISSED[:1])

compare = pk.heading(f"Compare All {N}", f"All {N}") + f"""
<p>Up is better, left is cheaper. The dashed line joins the {len(best)} best buys: no cheaper model scores as high.{ref(1)}</p>{missed}
<figure class="plot"><svg id="plot" role="img" aria-label="Score against cost per task for {NS} models"></svg></figure>
<div class="opts"><label for="find">Find a model <input id="find" type="search" placeholder="Gemini, Meta, MIT"></label><span id="shown" class="small"></span></div>
<div class="scroll"><table id="grid"><thead></thead><tbody></tbody></table></div>
<p class="small">Select a heading to sort. Select a name to see everything on that model. {sum("hf" in m for m in D.models)} models here have a Hugging Face card; the rest are closed or not out yet.{ref(13)}</p>"""

KEY = """<ul class="legend"><li><i class="d on"></i>On the Pareto line: nothing cheaper scores as high</li><li><i class="d"></i>{}</li>{}<li><i class="q"></i>Most attractive quadrant</li></ul>"""
AAM, AAG = D.aa["models"], D.aa["agents"]
charted = [r for r in AAM["rows"] if r[4] and r[3]]
everyone = pk.heading("Every Model, Score Against Cost", "Every Model") + f"""
<p>All {len(charted)} models that Artificial Analysis has a score and a cost for, each at its highest-scoring setting.{ref(14)} This guide covers {sum(bool(r[5]) for r in charted)} of them; select one of their dots to open its card.</p>
<p id="mapkey" class="key"></p>
{KEY.format("Any other model", '<li><i class="d low"></i>The same model at a lower setting, where that reaches the line</li>')}
<p class="swipe small">Swipe the chart sideways to see the rest.</p>
<figure class="plot scroll" tabindex="0" aria-label="Chart, scrolls sideways on a small screen"><svg id="map" role="img" aria-label="Artificial Analysis Intelligence Index against cost per task for {len(charted)} models. The list below has every number."></svg></figure>
<p id="maplost" class="small"></p>
<details><summary>Every number in this chart</summary><div class="scroll"><table id="maplist" class="nums-t"><thead><tr><th scope="col">Model and setting</th><th scope="col">Maker</th><th scope="col">Intelligence Index</th><th scope="col">Cost per task</th></tr></thead><tbody></tbody></table></div></details>"""

agents = pk.heading("Same Model, Different Coding Agent", "Coding Agent") + f"""
<p>A coding agent is the program a model works in, such as Codex or Claude Code. Artificial Analysis ran one model through each of them, so any gap here comes from the agent.{ref(14)} The last choice shows each agent with the strongest model tested in it, leaving out set-ups that mix models.</p>
<fieldset class="chips"><legend>Show</legend><div id="sets"></div></fieldset>
<p id="agentkey" class="key" aria-live="polite"></p>
{KEY.format("Any other agent", "")}
<p class="swipe small">Swipe the chart sideways to see the rest.</p>
<figure class="plot scroll" tabindex="0" aria-label="Chart, scrolls sideways on a small screen"><svg id="agents" role="img" aria-label="Artificial Analysis Coding Agent Index against cost per task by agent. The list below has every number."></svg></figure>
<details><summary>Every number in this chart</summary><div class="scroll"><table id="agentlist" class="nums-t"><thead><tr><th scope="col">Agent</th><th scope="col">Maker</th><th scope="col">Model</th><th scope="col">Coding Agent Index</th><th scope="col">Cost per task</th></tr></thead><tbody></tbody></table></div></details>
<p class="small">Costs are API prices per token. Most people pay for these agents by subscription, so their own cost can differ a lot.</p>"""

one = pk.heading("Everything on One Model", "One Model") + """
<div class="opts"><label for="who">Model <select id="who"></select></label></div><div id="card" class="one"></div>"""

boards = f"""<div class="two rev"><div>{pk.heading("Every Leaderboard, One Place", "Leaderboard")}
<p>{len(cards)} rankings from {len(D.boards)} sources.{ref(10)} {skill} of them test skill. The rest measure cost, speed, votes or usage, so they earn no ribbons.</p>
<p id="moved" class="changes" hidden></p>
<fieldset class="chips"><legend>Source</legend><div id="srcs"></div></fieldset><div id="srcd" class="srcd"></div></div>{pk.art(svg["fair"])}</div>
<div id="cards" class="bcards"></div>"""

bill = f"""{pk.heading("Cloud or ZBook?", "ZBook?")}
<div class="opts nums-in"><label for="tin">Input, million tokens a month <input id="tin" type="number" min="0" value="50"></label><label for="tout">Output, million tokens a month <input id="tout" type="number" min="0" value="10"></label>
<label for="price">ZBook price, $ <input id="price" type="number" min="1" value="4200"></label><label for="years">Years of use <input id="years" type="number" min="1" value="3"></label><label for="hours">Hours a day <input id="hours" type="number" min="1" max="24" value="8"></label></div>
<p id="verdict" class="key" aria-live="polite"></p>
<div class="two"><div><h3>Monthly bill</h3><ul id="bars" class="bars"></ul><p class="small">List prices with no caching or batch discount.{ref(2, 3, 4, 5, 6)} DeepSeek is shown at its peak rate; off-peak is half. OpenAI and Grok charge more for very long prompts. Grok 5 is shown at its list price; it costs half that during its beta. Muse Ember 1.1 has no token price here, and neither do the open models you would run yourself.</p></div>
<div>{pk.art(svg["bed"])}<h3>What fits at home</h3><div class="scroll"><table id="local"><thead><tr><th scope="col">Model</th><th scope="col">Score</th><th scope="col">Memory</th><th scope="col">Tokens a second</th><th scope="col">Hours a day</th></tr></thead><tbody></tbody></table></div>
<p class="small">Speeds come from 128 GB mini PCs with your chip, mostly running llama.cpp.{ref(7, 8)} A laptop may be slower, and setups differ: other tests got 20 to 38 for Mistral 5 Nano and 31 to 34 for gpt-oss. AA scores are for the hosted versions, so a 4-bit copy may do worse. The bill leaves out electricity.</p><p class="small"><b>Check the license:</b> Mistral 5 Nano needs a separate agreement for organizations with more than $1 billion in yearly revenue.</p></div></div>"""

labels = f"""{pk.heading("Read the Training Label", "Training Label")}{pk.art(svg["seeds"])}
<dl class="labels"><div><dt>Full corpus</dt><dd>You can download or rebuild the data.</dd></div><div><dt>Partly published</dt><dd>Datasets are named and many can be downloaded, but some stay private.</dd></div><div><dt>Categories only</dt><dd>The maker names types, such as web or code. No file list.</dd></div>
<div><dt>Minimal</dt><dd>Little or nothing on the data. Open weights do not change that.</dd></div></dl>
<p><b>{len(unsure)} ratings are unconfirmed:</b> {", ".join(unsure[:-1])} and {unsure[-1]}. Each model’s card says why.</p><p><b>Not reviewed yet:</b> {" and ".join(todo)}.</p>
<details><summary>Ten older models they grew from, 2018 to 2022</summary><ul class="found">{"".join(f'<li><b>{f["y"]}</b> <a href="{pk.esc(f["u"])}">{pk.esc(f["n"])}</a>: {pk.esc(f["now"])}</li>' for f in D.found)}</ul></details>
<p class="small">Each model’s ancestors, ways researchers probe hidden training data, and the two-page infographic are in the <a href="{OLD}">December 25 edition</a>.</p>"""

rows = [("Score, cost, time, context", "Artificial Analysis v5.1.1", "Dec 31, 2026", 1, ""), (f"Token prices, {len(priced) - 2} models", "Each vendor’s own page", "Dec 31, 2026", (2, 3, 4, 5), ""),
        ("Kimi K3.1 Pro, Ling prices", "Other platforms, in dollars", "Dec 31, 2026", 6, "warn"), ("Rankings", f"{len(D.boards)} leaderboards", D.READ, 10, ""), ("Two cost charts", "Artificial Analysis", D.aa["read"], 14, ""),
        (f"Training data, {new} models", "Vendor cards", "Dec 31, 2026", 12, ""), ("Training data, the rest", "Vendor disclosures", "Dec 25, 2026", 11, ""), ("Home speeds and sizes", "Community tests, mixed setups", "Dec 31, 2026", (7, 8), "warn")]
fresh = f"""{pk.heading("How Fresh Is Each Number?", "Fresh")}
<p>Each kind of number goes stale at its own pace, so each keeps its own date. Yellow rows need work first.</p>
<table id="ages" class="ages"><thead><tr><th scope="col">Number</th><th scope="col">Read from</th><th scope="col">Last read</th></tr></thead><tbody>{"".join(f'<tr class="{w}"><th scope="row">{a}</th><td>{b}{ref(*(r if isinstance(r, tuple) else (r,)))}</td><td>{c}</td></tr>' for a, b, c, r, w in rows)}</tbody></table>
<ul class="found">{"".join(f"<li>{x}</li>" for x in ["Moonshot and Ant list these two prices in yuan on their own pages.", "June scores are left out: they used index v4.0, a different scale.", f"{low} of {len(cards)} rankings are under 80% confidence.", *([f"GPT-Ada leads {ada} {'ranking' if ada == 1 else 'rankings'} but has no public price, so it is not in the list."] if ada else []), f"Best buys were also checked against {len(D.RIVALS)} Artificial Analysis models not listed here, read {D.aa['read']}."])}</ul>"""

html = pk.page(
    title="Which Model Should I <mark>Pick</mark>?", tab="Model guide", edition="Model guide",
    description=f"Compare {N} AI models by score, cost, speed, license and training data.",
    hero=svg["garden"],
    lead=f"""<p class="intro">Score, cost, speed and training data for {N} AI models, joined in one list.{ref(1)} Every number keeps its date.</p>
<dl class="terms"><div class="mint"><dt>{len(best)} best buys</dt><dd>No cheaper model scores as high.</dd></div><div class="coral"><dt>{len(scored) - len(best)} beaten</dt><dd>Another model costs less and scores the same or higher.</dd></div></dl>
<p class="key">Fable scores {opus["s"] - fable["s"]} points below Opus and costs {times:.1f} times as much per task.</p>""",
    panels=[sec("pick", pick, "gold"), sec("compare", compare, "sky"), sec("every", everyone, "lav"), sec("model", one, "mint"), sec("agents-sec", agents, "gold"), sec("boards", boards, "lav"), sec("bill", bill, "coral"), sec("data", labels, "gold", 6), sec("fresh", fresh, "sky", 6)],
    synthesis=f"From Sol at {sol['s']} to Opus at {opus['s']}, each extra point costs about <mark>{point * 100:.0f} cents a task</mark>. Decide what a point is worth to you.",
    sources=[
        '<a href="https://artificialanalysis.ai/leaderboards/models">Artificial Analysis, model leaderboard</a>, Intelligence Index v5.1.1, copy retrieved Dec 31, 2026 (05:16 UTC). Grok 5 read Jan 1, 2027; its context size is from <a href="https://docs.x.ai/developers/models/grok-5">xAI</a>.',
        '<a href="https://aistudio.google.com/docs/pricing">Google, Gemini API prices</a>, read Dec 31, 2026.',
        '<a href="https://developers.openai.com/api/docs/pricing">OpenAI, API prices</a>, for prompts up to 272,000 tokens.',
        '<a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic, Claude prices</a>.',
        'Vendor price pages: <a href="https://api-docs.deepseek.com/quick_start/pricing">DeepSeek</a>, <a href="https://docs.z.ai/guides/overview/pricing">Z.ai</a>, <a href="https://docs.x.ai/developers/pricing">xAI</a> (prompts under 200,000 tokens), <a href="https://www.alibabacloud.com/help/en/model-studio/model-pricing">Alibaba Cloud</a>, <a href="https://dev.meta.ai/docs/pricing-rate-limits">Meta</a> and <a href="https://www.kimi.com/en/blog/kimi-k3-2-flash">Moonshot, for Kimi K3.2 Flash</a>.',
        'Kimi K3.1 Pro in dollars from <a href="https://www.orcarouter.ai/blog/kimi-k3-1-pro-vs-deepseek-v4-1-pro">OrcaRouter</a>; <a href="https://platform.kimi.com/">Moonshot</a> lists ¥13 in and ¥68 out. Ling in dollars from ZenMux, shown on <a href="https://developer.ant-ling.com/en/docs/models/price/">Ant’s price page</a>; Ant charges ¥2.20 and ¥8.80.',
        '<a href="https://github.com/hogeheer499-commits/strix-halo-guide/blob/main/README.md">Strix Halo Guide</a>: Qwen4, Dec 6, 2026; size from <a href="https://ollama.com/cabalbl4/qwen4-35b-a3b:q4_K_M">an Ollama package</a>, vision part included. Mistral 5 Nano from <a href="https://localaimaster.com/blog/mistral-5-nano-local-setup">Local AI Master</a>, with other results from <a href="https://www.pondhouse-data.com/blog/mistral-5-nano-nemochonk-local-benchmark">Pondhouse</a> and <a href="https://kingy.ai/blog/mistral-5-nano-strix-halo/">Kingy</a>.',
        '<a href="https://github.com/nabe2030/muse-glimmer-1.5-ryzen-ai-max-395">Muse Glimmer 1.5 on Ryzen AI Max+ 395</a>, published Dec 21 to 22, 2026. Inkling 2 Mini and Nemotron from <a href="https://github.com/Graphene-Lab/Ryzen-AI-Max-395-SUPERFAST">Graphene Lab</a>; gpt-oss from <a href="https://github.com/huppiflupp/strix-halo-llm-speeds">strix-halo-llm-speeds</a>.',
        'Bill formula: ZBook price ÷ months of use, against list price × tokens, from Brent’s earlier AI Cost Index (June 2026). ZBook price set to $4,200 on Dec 31, 2026.',
        f"Rankings, read {D.READ}: " + ", ".join(f'<a href="{pk.esc(x["url"])}">{pk.esc(x["n"])}</a>' for x in D.boards) + ". Each card shows its own source, date and confidence.",
        f'<a href="{OLD}">AI Model Evidence Guide v1.3</a>, Dec 25, 2026: licenses for 12 models and training data for 11 of them.',
        f'Training-data check, Dec 31, 2026, and Jan 1, 2027 for Grok 5: {new} models. The vendor documents are linked on each model’s card.',
        'Hugging Face model cards, each in the maker’s own account, confirmed Jan 1, 2027. Kimi K3.2 Flash has none from Moonshot yet; the copies by other users are not official.',
        f'Both cost charts are rebuilt from Artificial Analysis figures, unaltered, under its <a href="https://artificialanalysis.ai/brand-kit">rules for reuse</a>: <a href="{AAM["url"]}">Artificial Analysis Intelligence Index {AAM["index"]}</a> and <a href="{AAG["url"]}">Artificial Analysis Coding Agent Index {AAG["index"]}</a>, read {D.aa["read"]}.',
    ],
    version=VERSION, date="Scores, costs and prices read December 31, 2026", weak=f"{len(unsure)} of {N} training-data ratings are unconfirmed", next_=f"rankings refresh on Sunday, {sunday:%B} {sunday.day}, {sunday.year}",
    github="https://github.com/btaira/ai-models-guide",
)
CSS = """
.jump{display:flex;gap:6px 18px;overflow-x:auto;padding:2px 2px 12px;font-weight:700}.jump a{flex:none;display:inline-flex;align-items:center;min-height:44px;color:var(--ink);text-underline-offset:5px}
section{scroll-margin-top:12px}.small{font-size:.95rem}
fieldset{border:0;margin:0;padding:0}legend{padding:0;font-weight:700;margin-bottom:6px}.chips div{display:flex;flex-wrap:wrap;gap:8px}
.chips label{position:relative;display:inline-flex;align-items:center;min-height:44px;padding:4px 15px;border:2px solid var(--line);border-radius:18px 13px 20px 12px/13px 20px 12px 18px;background:var(--sheet);font-weight:700;cursor:pointer}
.chips input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}.chips label:has(:checked){background:var(--yel);color:#101B45}.chips label:has(:focus-visible){outline:3px solid var(--link);outline-offset:3px}
.opts{display:flex;flex-wrap:wrap;align-items:center;gap:10px 24px}.opts label{display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-weight:700}
select,input[type=search],input[type=number]{font:inherit;font-weight:400;min-height:44px;max-width:100%;padding:4px 12px;color:var(--ink);background:var(--sheet);border:2px solid var(--line);border-radius:13px 10px 14px 9px/10px 14px 9px 13px}input::placeholder{color:var(--mut);opacity:1}
.tick{min-height:44px;cursor:pointer}.tick input{width:22px;height:22px;accent-color:var(--link)}
.nums-in{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:end}.nums-in label{display:grid;gap:4px}.nums-in input{width:100%}
.site-theme select{border:0;background:transparent;font-weight:700}
.why{font:700 1.75rem/1.15 Caveat,cursive}
.picks{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.picks li{display:flex;flex-direction:column;gap:3px;padding:14px 16px;background:var(--sheet);border:2px solid var(--line);border-radius:22px 15px 25px 13px/15px 24px 13px 22px}.picks li:first-child{box-shadow:0 5px 0 var(--shadow)}
.picks .big1{font:700 2.75rem/1 Caveat,cursive;color:var(--num)}.picks .empty{grid-column:1/-1}
.nm{font:inherit;font-weight:700;color:var(--ink);background:none;border:0;padding:0;text-align:left;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px;text-decoration-color:var(--link);cursor:pointer;min-height:32px}.picks .nm{font:700 1.75rem/1.05 Caveat,cursive}
.plot{background:var(--sheet);border:2px solid var(--line);border-radius:20px 26px 16px 24px/24px 16px 26px 18px;padding:6px}.plot svg{display:block;width:100%;height:400px}.plot .tx{font-size:16px}.plot .dot{cursor:pointer}
#grid{min-width:940px}#grid th button{font:inherit;font-weight:700;color:inherit;background:none;border:0;padding:0;min-height:44px;cursor:pointer;text-align:inherit}#grid th[aria-sort] button{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:5px}
#grid th:first-child,#grid td:nth-child(n+7),#grid th:nth-child(n+7),#ages td,#ages th{text-align:left}#grid tbody th{position:sticky;left:0;background:var(--sky);z-index:1;min-width:252px}.bars .on,#grid .on{color:inherit}#grid td{white-space:nowrap}#grid td:nth-child(7){white-space:normal;min-width:170px}
.bb{display:inline-block;margin-left:8px;padding:0 8px;border-radius:9px 7px 10px 6px;background:var(--mint);border:1.5px solid var(--line);font-size:.9rem;font-weight:700;white-space:nowrap}
.one{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:start}.one>div{background:var(--sheet);border:2px solid var(--line);border-radius:22px 15px 25px 13px/15px 24px 13px 22px;padding:14px 16px;display:grid;gap:8px}
.stats{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px}.stats b{display:block;font:700 2.1rem/1 Caveat,cursive;color:var(--num)}.one ul{list-style:none;padding:0;display:grid;gap:5px}.one li b{display:inline-block;min-width:2.1em;color:var(--num)}.on{color:var(--mut);font-size:.95rem}
.bcards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.bcards article{display:flex;flex-direction:column;gap:7px;background:var(--sheet);border:2px solid var(--line);border-radius:22px 15px 25px 13px/15px 24px 13px 22px;padding:14px 16px}
.bcards ol,.bars{list-style:none;padding:0;margin:0;display:grid;gap:5px}.bcards li,.bars li{position:relative;display:flex;justify-content:space-between;gap:10px;align-items:center;min-height:34px;padding:2px 9px;isolation:isolate}.bcards li>i,.bars li>i{position:absolute;inset:0 auto 0 0;z-index:-1;border-radius:9px 7px 11px 6px;background:var(--lav)}.bcards li>b,.bars b{white-space:nowrap}
#bill .two{align-items:start}.bars li>i{background:var(--sheet)}.bars .home{outline:2.5px solid var(--line);border-radius:9px 7px 11px 6px}.bars .home>i{background:var(--mint)}
.conf{padding:0 7px;border-radius:8px 6px 9px 7px;background:var(--gold);color:var(--ink);font-weight:700}summary{cursor:pointer;font-weight:700;min-height:32px}details[open] summary{margin-bottom:6px}
.changes{padding:8px 14px;background:var(--sheet);border:2px solid var(--line);border-radius:18px 13px 20px 12px/13px 20px 12px 18px}.srcd{display:grid;gap:4px}.moved,.picks .beta,.one .beta{align-self:flex-start;justify-self:start;margin:0}.beta{background:var(--gold)}
.plot.scroll{overflow-x:auto}.swipe{display:none}@media(max-width:900px){.swipe{display:block}}.plot .tx .nm-l{font-size:15px;paint-order:stroke;stroke:var(--sheet);stroke-width:3px;stroke-opacity:.8}.plot.scroll svg{max-width:none}.plot .low{opacity:.75}.legend{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:4px 22px}.legend li{display:flex;align-items:center;gap:8px}.legend i{flex:none}
.d{width:16px;height:16px;border:1.7px solid var(--ink);border-radius:52% 48% 55% 45%/48% 54% 46% 52%;background:var(--sheet)}.d.on{background:var(--green)}.d.low{width:10px;height:10px;border:0;background:var(--mut)}.q{width:24px;height:16px;background:var(--mint);border:1px solid var(--line)}
.nums-t th:nth-child(-n+2),.nums-t td:nth-child(2){text-align:left}#agentlist th:nth-child(3),#agentlist td:nth-child(3){text-align:left}.nums-t .low th{font-weight:400;padding-left:22px}
.labels{display:grid;gap:8px}.labels dt{font-size:1.5rem;margin:0}.found{padding-left:1.1em;display:grid;gap:6px}
#local td,#local th{padding:6px 6px}.no{font-weight:700;color:var(--ink);background:var(--gold);border-radius:7px;padding:0 6px}.warn{background:var(--gold)}.ages th[scope=row]{font-weight:700}
@media(max-width:1150px){.bcards{grid-template-columns:repeat(2,minmax(0,1fr))}.nums-in{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:820px){.picks,.one{grid-template-columns:minmax(0,1fr)}#boards .art{order:-1;max-width:460px}}
@media(max-width:600px){.bcards{grid-template-columns:minmax(0,1fr)}.nums-in{grid-template-columns:repeat(2,minmax(0,1fr))}.plot svg{height:360px}.plot .tx{font-size:14.5px}#grid tbody th{min-width:132px;max-width:132px}.bb{margin-left:0}}
"""
JS = open("app.js", encoding="utf8").read()
HOT = open("hot.html", encoding="utf8").read()
search = f"Guide to {N} AI models. Pick a priority such as best value, agentic coding or models that run on a ZBook and get three suggestions, sort one comparison table, see every Artificial Analysis model and coding agent charted by score and cost, open everything known on one model, browse {len(cards)} leaderboard rankings, and compare a monthly cloud bill with a ZBook laptop. Hand-drawn watercolor garden style, light and dark."
html = html.replace("<title>Model guide</title>", f'<title>Model guide</title>\n<meta name="claude:search" content="{pk.esc(search)}">', 1)
html = html.replace("</style>\n</head>", CSS + "</style>\n</head>", 1)
nav = "".join(f'<a href="#{i}">{t}</a>' for i, t in (("pick", "Pick"), ("compare", "Compare"), ("every", "Every model"), ("model", "One model"), ("agents-sec", "Coding agents"), ("boards", "Leaderboards"), ("bill", "Cloud or ZBook"), ("data", "Training data"), ("fresh", "Freshness")))
html = html.replace("</header>\n<main>", f'</header>\n<nav class="jump" aria-label="Sections">{nav}</nav>\n<main>', 1)
blob = json.dumps(dict(models=D.models, boards=D.boards, read=D.READ, aa=D.aa), ensure_ascii=False).replace("</", "<\\/")
html = html.replace("</body>", f"<script>\n{{\nconst DATA={blob};\n{JS}\n}}\n</script>\n{HOT}\n</body>", 1)
a, b = f"<footer><span>{VERSION}</span>", "https://github.com/btaira/ai-models-guide/commits/main/"
assert html.count(a) == 1
html = html.replace(a, f'<footer><span id="ver">{VERSION}</span><a href="{b}">Version history</a>')
pk.write("../index.html", html, arts, "This page is a tool, so the poster targets for words, digits and panel count were not used.")
for n, v, key in D.boards[0]["cards"][0]["rows"]:  # the newest index scores against the model list
    if key not in M or M[key]["s"] != round(v):
        print("CHECK: the Intelligence Index ranking has", n, v, "but the model list has", M[key]["s"] if key in M else "no such model")
for n, here, now in D.DRIFT:
    print("CHECK: the model list has", n, here, "but Artificial Analysis now has", now or "no score for it")
listed = [r for c in cards if c["t"] not in ("Market share by lab", "Top apps") for r in c["rows"]]  # those two rank companies and apps
missing = Counter(D.base(n) for n, _, key in listed if not key)
print("NOT LISTED: top-five models the guide does not have, and in how many rankings. Look for another spelling (ALIAS in data.py) first:", ", ".join(f"{n} {k}" for n, k in missing.most_common()))
print("version", VERSION, "| rankings read", D.READ, "|", len(cards), "rankings,", skill, "skill,", low, "under 80% | podium", D.top[:3])
