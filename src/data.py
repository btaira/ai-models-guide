"""One record per model, joined from the three repos plus the December 31 re-read. build.py puts it in the page."""
import json, re
RANK = json.load(open("boards.json")); B, READ = RANK["sources"], RANK["read"]  # READ: date of the last rankings refresh
G = {m["name"]: m for m in json.load(open("guide.json"))["models"]}
FOUND = json.load(open("guide.json"))["found"]
NOW = json.load(open("aa.json"))  # every model and coding agent on Artificial Analysis: score and cost only, from scripts/read_aa.py
# Artificial Analysis models table, copy retrieved 2026-12-31 05:16 UTC, Grok 5 on 2027-01-01: score, $/task, minutes/task, s to first token, context
AA = """Claude Opus 5.6|Anthropic|Max|65|11.54|27.1|166.69|1M|4|20
Claude Fable 5.2|Anthropic|Max|62|32.67|52.1|269.48|1M|8|40
GPT-6.3 Astra|OpenAI|Max|61|9.33|17.7|197.41|1M|8|40
Grok 5|SpaceX Super Intelligence (xAI)|High|60|2.98|4.8|18.44|576K|2|6
Claude Sonnet 5.6|Anthropic|Max|59|7.96|22.4|133.43|1M|2|10
Gemini 4 Neon|Google DeepMind|Xhigh|59|10.79|25.6|55.31|1M|3|15
Gemini 4 Carbon|Google DeepMind|High|55|8.74|31.8|68.79|1M|4|20
Gemini 4 Helium|Google DeepMind|Xhigh|55|3.78|12.6|32.55|1M|1.5|7.5
GPT-6.2 Sol|OpenAI|Max|54|1.14|9.4|83.81|1M|2|10
Gemini 4 Hydrogen|Google DeepMind|Xhigh|51|3.72|15.3|56.52|1M|1.5|7.5
GPT-6.1 Terra|OpenAI|Max|47|1.08|15.2|180.42|1M|1|5
Kimi K3.2 Flash|Moonshot AI|Max|44|1.13|33.2|41.74|1M|.3|1.2
Kimi K3.1 Pro|Moonshot AI|Max|43|4.55|36.7|167.06|1M|2|10
Ling-3.3-flash|inclusionAI (Ant)||41|4.58|16.2|10.56|1M|.35|1.4
DeepSeek V4.1 Flash 1214|DeepSeek|Max|40|1.17|21.8|33.47|1M|.3|1.2
Muse Wonder|Meta|Max|40|8.32|7.7|12.21|1M|4|20
Qwen4 Max|Alibaba||39|2.38|22.0|84.16|984K|1.5|4.5
GLM-5.4|Z.ai|Max|37|9.25|13.1|32.59|1M|1.4|4.4
Grok 4.7|SpaceXAI|Xhigh|34|14.48|31.5|63.02|500K|2|6
Muse Glimmer 1.5|Meta|Xhigh|31|2.77|6.2|14.73|1M||
GPT-6 Luna|OpenAI|Max|24|0.27|10.4|64.58|1M|.1|.5
Muse Ember 1.1|Meta|Max|37|0.0932|6.7|17.88|1M||
Mistral 5 Nano|Mistral|Max|34|0.57|7.8|29.35|1M||
Qwen4 35B-A3B|Alibaba|Xhigh|24|0.24|48.6|57.12|984K||
Inkling 2 Mini|Thinking Machines||19|0.72|30.9|38.48|1M||
Nemotron 3.5 Super VL|NVIDIA||13|0.70|5.2|10.21|1M||"""
# Fits in 96 GB: file size in GB, plain tokens a second on a Ryzen AI Max+ 395 with 128 GB
HOME = {"Mistral 5 Nano": (53, 31), "Muse Glimmer 1.5": (16, 13.2), "Qwen4 35B-A3B": (36, 49.8), "Inkling 2 Mini": (18, 29.5), "Nemotron 3.5 Super VL": (66, 30.1)}
OPEN = {"Mistral 5 Nano": "Mistral license", "Qwen4 35B-A3B": "Apache 2.0", "Inkling 2 Mini": "Apache 2.0", "Nemotron 3.5 Super VL": "OpenMDW 1.1"}
# Model cards on Hugging Face, each in the maker's own account. Confirmed January 1, 2027. Closed models have none.
HF = {"Kimi K3.1 Pro": "moonshotai/Kimi-K3.1-Pro", "Ling-3.3-flash": "inclusionAI/Ling-3.3-flash", "DeepSeek V4.1 Flash 1214": "deepseek-ai/DeepSeek-V4.1-Flash-1214", "GLM-5.4": "zai-org/GLM-5.4",
      "Muse Glimmer 1.5": "meta-models/Muse-Glimmer-1.5-30B", "Mistral 5 Nano": "mistralai/NemoChonk-Nano-95B-A7B-Preview", "Qwen4 35B-A3B": "Qwen/Qwen4-35B-A3B", "Inkling 2 Mini": "thinkingmachines/Inkling-2-Mini",
      "Nemotron 3.5 Super VL": "nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16", "OLMo 3.1 32B Instruct": "allenai/Olmo-3.1-32B-Instruct", "Apertus 1.5 70B": "swiss-ai/Apertus-v1.5-70B"}
ALIAS = {"Qwen4-Max": "Qwen4 Max", "Muse Wonder 1.0": "Muse Wonder", "Gemini Helium": "Gemini 4 Helium", "Ling 3.3 Flash": "Ling-3.3-flash", "Qwen4 35B A3B": "Qwen4 35B-A3B"}
base = lambda n: ALIAS.get(re.sub(r"\s*\(.*?\)", "", n).strip(), re.sub(r"\s*\(.*?\)", "", n).strip())
num = lambda v: float(v) if v else None
BETA = {"Grok 5": "Invited beta only"}  # not open to everyone yet: shown next to the name wherever the model is suggested
LATER = {"Grok 5": "Jan 1, 2027"}  # models read after the December 31 check
KEEP = {"Anthropic", "OpenAI", "Google DeepMind", "Alibaba", "Meta"}  # hosted only, for the models the guide had not covered
OA, GD = "https://deploymentsafety.openai.com/", "https://deepmind.google/models/model-cards/"
C, N, P = "Categories only", "Minimal disclosure", "Partly published"
ARGON = "Google points each Gemini 4 card back to its parent, ending at Gemini 4 Argon. That card names public web documents, code, images, audio and video, downloadable public datasets, crawled data and commercially licensed data."
# Training-data check, December 31, 2026. (rating, unconfirmed?, what is disclosed, what the evidence shows, links)
NEW = {
 "Claude Sonnet 5.6": (C, 1, "Anthropic lists a training-data summary for this model on its Trust Center. Its cards for earlier Claude models name public web data, public and private datasets, opted-in user data and synthetic data.", "Unconfirmed. The summary exists but was not opened in this check. The rating follows Opus 5.6, released the same day, and Sonnet 5.5.", [["https://trust.anthropic.com/resources", "Anthropic Trust Center"], ["https://anthropic.com/transparency", "Transparency Hub"]]),
 "GPT-6.2 Sol": (N, 0, "OpenAI says only that the data was diverse and filtered to reduce personal information.", "The system card names no source types and no dataset. OpenAI's GPT-5.6 card did name public web, partner, user and trainer data, so the newer cards say less.", [[OA + "gpt-6-2-astra-sol/gpt-6-2-astra-sol.pdf", "GPT-6.2 system card"]]),
 "GPT-6.1 Terra": (N, 0, "OpenAI says it uses the same kinds of data as GPT-6 Astra. That card describes diverse, filtered datasets.", "Neither card names a source type or a dataset.", [[OA + "gpt-6-1-terra/gpt-6-1-terra.pdf", "GPT-6.1 Terra system card"]]),
 "GPT-6 Luna": (N, 0, "OpenAI describes diverse datasets, filtered to reduce personal information.", "The October 2026 update names no source type or dataset.", [[OA + "gpt-6-october", "GPT-6 Sol and Luna update"]]),
 "Gemini 4 Carbon": (C, 0, ARGON, "Carbon's card gives no separate list. No dataset names, mixture or corpus are published.", [[GD + "gemini-4-carbon/", "Carbon model card"], [GD + "gemini-4-argon/", "Argon model card"]]),
 "Gemini 4 Hydrogen": (C, 0, ARGON, "Hydrogen's card points to Carbon, which points to Argon. No dataset names, mixture or corpus are published.", [[GD + "gemini-4-hydrogen/", "Hydrogen model card"], [GD + "gemini-4-argon/", "Argon model card"]]),
 "Gemini 4 Helium": (C, 0, ARGON, "Google calls it Gemini Helium. Its card points to Hydrogen, then Carbon, then Argon. No dataset names, mixture or corpus are published.", [[GD + "gemini-helium/", "Helium model card"], [GD + "gemini-4-argon/", "Argon model card"]]),
 "Kimi K3.2 Flash": (N, 0, "The launch post names no training data and no base model.", "Moonshot published a data summary for Kimi K3, but nothing says it covers this model. Check again when the weights come out.", [["https://www.kimi.com/en/blog/kimi-k3-2-flash", "Kimi K3.2 Flash post"]]),
 "Qwen4 Max": (N, 1, "No training-data disclosure was found.", "Unconfirmed. This rests on one search, not a full read of Alibaba's documents.", [["https://www.alibabacloud.com/help/en/model-studio/qwen4-max", "Alibaba model page"]]),
 "Muse Wonder": (N, 0, "Meta's model card says only that the training data was multilingual.", "A general Meta page names public, licensed and Meta product data, including public Facebook and Instagram posts. It does not say which models that covers.", [["https://research.meta.ai/static/muse-wonder-model-card", "Muse Wonder model card"], ["https://transparency.meta.com/features/ai-at-meta-training-data/", "Meta on training data"]]),
 "Kimi K3.1 Pro": (C, 1, "It is trained further from Kimi K3. Moonshot's summary for K3 names Common Crawl, its own crawl, licensed and other private data, and synthetic data. It says user data was not used.", "Changed from Minimal. The Models Guide said Moonshot had published no source types, but the K3 summary, updated October 22, names them. Unconfirmed because it covers only the K3 base, not the later training.", [["https://huggingface.co/moonshotai/Kimi-K3.1-Pro", "K3.1 Pro model card"], ["https://statics.kimi.ai/kimi-tns/Public%20Summary%20of%20Training%20Content%20for%20Kimi%20K3.pdf?v=f2941d8bbbf493ec", "Kimi K3 data summary"]]),
}
NEW.update({
 "Grok 5": (N, 1, "The launch post gives an amount, 100 trillion tokens, but names no source types and no dataset.", "Unconfirmed. It launched in beta on December 31, 2026, and its model card is still to come. The Grok 4.7 card did name broad source types, so check again when this one is out.", [["https://x.ai/news/grok-5", "Grok 5 launch post"], ["https://docs.x.ai/developers/models/grok-5", "xAI model page"]]),
 "Mistral 5 Nano": (N, 0, "Mistral's card describes the training schedule but names no data sources.", "It was trained from scratch, jointly with NVIDIA. Mistral calls this a preview release.", [["https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview", "Mistral 5 Nano model card"]]),
 "Inkling 2 Mini": (C, 1, "Thinking Machines names open-internet data, data from partners under agreements, and synthetic data it made itself.", "Unconfirmed. That page describes general practice, not this model. Only the larger Inkling 2 Small has its own data summary.", [["https://thinkingmachines.ai/training-data-documentation/", "Training data documentation"], ["https://thinkingmachines.ai/model-card/inkling-2-mini/", "Inkling 2 Mini model card"]]),
 "Nemotron 3.5 Super VL": (P, 0, "NVIDIA names its datasets, gives token counts for each collection and links public downloads for its pretraining sets.", "Not a full corpus: some later-stage training sets are listed as private or undisclosed.", [["https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16", "Nemotron model card"]]),
})
OLDQ = {"Muse Glimmer 1.5", "Ling-3.3-flash"}  # the guide itself marks these two unverified
models = []
for line in AA.split("\n"):
    n, dev, st, sc, c, t, f, ctx, i, o = line.split("|")
    g = G.get(n)
    if g: assert g["aaScore"] == int(sc), (n, g["aaScore"], sc)  # the guide and the fresh read must agree
    acc = g["access"] if g else "Proprietary" if n in BETA else "Open weights · " + OPEN[n] if n in OPEN else "Proprietary" if dev in KEEP else "Weights promised, not out yet" if n == "Kimi K3.2 Flash" else "Not reviewed"
    models.append(dict(n=n, dev=dev, set=st, s=int(sc), c=num(c), t=num(t), f=num(f), ctx=ctx, i=num(i), o=num(o), acc=acc))
for n in ("OLMo 3.1 32B Instruct", "Apertus 1.5 70B"):
    models.append(dict(n=n, dev=G[n]["developer"], set="", s=None, c=None, t=None, f=None, ctx="", i=None, o=None, acc=G[n]["access"]))
names = {m["n"] for m in models}
# A best buy must also beat the models this guide does not list, each at its top setting
RIVALS = [dict(n=base(n), s=round(s), c=c) for n, _, s, c, top in NOW["models"]["rows"] if top and c and base(n) not in names]
beats = lambda x, m: x["c"] <= m["c"] and x["s"] >= m["s"] and (x["c"] < m["c"] or x["s"] > m["s"])
for m in models:
    g = G.get(m["n"])
    m["tr"] = g["transparency"] if g else "Not reviewed"
    m["q"] = m["n"] in OLDQ
    if m["n"] in NEW:
        m["tr"], q, what, note, links = NEW[m["n"]]
        m["q"] = bool(q)
        m["ev"] = dict(corpus=what, note=note, links=links, read=LATER.get(m["n"], "Dec 31, 2026"))
    elif g: m["ev"] = dict(corpus=g["corpus"], note=g["evidenceNote"], best=g["bestFor"], links=[[g["primaryUrl"], g["primaryLabel"]], [g["corpusUrl"], "Corpus or rebuild files"] if g["corpusUrl"] else [g["researchUrl"], g["researchLabel"]]], read="Dec 25, 2026")
    if m["n"] in HOME: m["home"] = HOME[m["n"]]
    if m["n"] in BETA: m["beta"] = BETA[m["n"]]
    if m["n"] in LATER: m["read"] = LATER[m["n"]]
    if m["n"] in HF: m["hf"] = "https://huggingface.co/" + HF[m["n"]]
    r = [x for x in [x for x in models if x["s"] is not None] + RIVALS if m["s"] is not None and beats(x, m)]
    m["front"] = m["s"] is not None and not r
    if r: m["beat"] = {k: min(r, key=lambda x: (-x["s"], x["c"]))[k] for k in "nsc"}  # the strongest model that beats it
scored = [m for m in models if m["s"] is not None]
MISSED = [x for x in RIVALS if not any(beats(y, x) for y in scored + RIVALS)]  # best buys this guide does not cover
now = {base(n): (round(s), c) for n, _, s, c, top in NOW["models"]["rows"] if top}
DRIFT = [(m["n"], (m["s"], m["c"]), now.get(m["n"])) for m in scored if m["n"] not in now or now[m["n"]][1] is None or now[m["n"]][0] != m["s"] or abs(now[m["n"]][1] / m["c"] - 1) > .02]
aa = dict(read=NOW["read"], models={**NOW["models"], "rows": [[*r, base(r[0]) if base(r[0]) in names else ""] for r in NOW["models"]["rows"]]}, agents=NOW["agents"])
boards = []
for x in B:
    intro, _, more = x["desc"].partition(". ")  # the first sentence always shows; the rest opens on request
    boards.append(dict(n=x["name"].replace(" (SEAL)", ""), tag=x["tag"], url=x["url"], d=intro.rstrip(".") + ".", more=more, cards=[dict(t=b["t"], m=b["metric"], d=b["desc"], rows=[[r[0], r[1], base(r[0]) if base(r[0]) in names else ""] for r in b["rows"]], max=b["max"], inv=b.get("inv", 0), pre=b.get("pre", ""), unit=b.get("unit", ""), note=b["note"], date=b["date"], upd=b["upd"], conf=b["conf"], url=b.get("url", x["url"]), skill=b.get("tally") is not False) for b in x["cards"]]))
cards = [c for x in boards for c in x["cards"]]
tally = {}
for c in cards:
    if c["skill"]: tally[base(c["rows"][0][0])] = tally.get(base(c["rows"][0][0]), 0) + 1
top = sorted(tally.items(), key=lambda k: -k[1])
found = [dict(y=f["year"], n=f["name"], now=f["now"], u=f["primaryUrl"]) for f in FOUND]
if __name__ == "__main__":
    sc = [m for m in models if m["s"] is not None]
    print(len(models), "models", len(sc), "scored;", "frontier:", [(m["n"], m["s"], m["c"]) for m in sorted(sc, key=lambda m: m["c"]) if m["front"]])
    print("beaten:", [(m["n"], "by", m["beat"]) for m in sc if not m["front"]])
    from collections import Counter
    print(Counter(m["tr"] for m in models), "priced", sum(m["i"] is not None for m in models), "unconfirmed", [m["n"] for m in models if m["q"]])
    print(len(boards), "sources", len(cards), "rankings", sum(c["skill"] for c in cards), "skill", top[:6], "under 80%:", sum(int(re.sub(r"\D", "", c["conf"])) < 80 for c in cards))
    print("leaders not in list:", sorted({c["rows"][0][0] for c in cards if not c["rows"][0][2]}))
