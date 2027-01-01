"""Clicks every control on the page. Needs Playwright and Chrome: python3 tests/controls.py"""
from pathlib import Path
from playwright.sync_api import sync_playwright
PAGE = Path(__file__).resolve().parents[1].joinpath("index.html").as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--no-sandbox"]); g=b.new_page(viewport={"width":1280,"height":900})
    err=[]; g.on("pageerror",lambda e:err.append(str(e))); g.goto(PAGE); g.wait_for_timeout(500)
    names=lambda: g.eval_on_selector_all("#picks .nm","e=>e.map(x=>x.textContent)")
    want={"best":["Claude Opus 5.6","Claude Fable 5.2","GPT-6.3 Astra"],"value":["GPT-6.2 Sol","Gemini 4 Hydrogen","Gemini 4 Helium"],"quick":["GPT-6.2 Sol","Gemini 4 Helium","Gemini 4 Hydrogen"],
     "code":["Claude Sonnet 5.6","Claude Opus 5.6","GPT-6.3 Astra"],"hw":["Claude Opus 5.6","GPT-6.3 Astra","Claude Sonnet 5.6"],"home":["Mistral 5 Nano","Muse Glimmer 1.5","Qwen4 35B-A3B"],"open":["Kimi K3.1 Pro","Ling-3.3-flash","DeepSeek V4.1 Flash 1214"],
     "mit":["Ling-3.3-flash","DeepSeek V4.1 Flash 1214","Muse Glimmer 1.5"],"data":["OLMo 3.1 32B Instruct","Apertus 1.5 70B"]}
    for k,v in want.items():
        g.check(f"#rule-{k}",force=True); assert names()==v,(k,names())
    print(len(want),"priorities ok; hardware note:",g.inner_text("#skip") or "-"); g.check("#rule-hw",force=True); print(g.inner_text("#skip"))
    g.check("#rule-best",force=True); g.select_option("#cap","5"); assert names()[0]=="Gemini 4 Helium",names(); g.check("#openonly"); assert names()[0]=="Kimi K3.1 Pro",names()
    g.check("#rule-code",force=True); assert not names(); print("empty state:",g.inner_text("#picks"))
    g.click('[data-sort=c]'); first=g.inner_text("#grid tbody tr:first-child th"); assert "Ember" in first,first; g.click('[data-sort=c]'); assert "Fable" in g.inner_text("#grid tbody tr:first-child th")
    g.fill("#find","meta"); assert g.locator("#grid tbody tr").count()==3,g.inner_text("#shown"); g.fill("#find","")
    g.click('#grid [data-model="Grok 4.7"]'); g.wait_for_timeout(700); assert g.input_value("#who")=="Grok 4.7"; t=g.inner_text("#card"); assert "Beaten" in t; print(t[:330].replace("\n"," | "))
    for m,w in {"Gemini 4 Helium":"Categories only","GPT-6.2 Sol":"Minimal disclosure","Kimi K3.1 Pro":"Categories only, unconfirmed","Qwen4 Max":"Minimal disclosure, unconfirmed"}.items():
        g.select_option("#who",m); c=g.inner_text("#card"); assert w in c and "Read Dec 31, 2026" in c,(m,c)
    n=0
    for i in range(g.locator("#srcs input").count()): g.check(f"#src-{i}",force=True); n+=g.locator("#cards article").count()
    assert f"{n} rankings from" in g.inner_text("#boards"),n; assert g.input_value("#price")=="4200"; print("default:",g.inner_text("#verdict")); g.fill("#tout","20"); print(g.inner_text("#verdict")); print(g.inner_text("#local tbody").replace("\n"," | "))
    g.fill("#tin","0"); g.fill("#tout","0"); g.fill("#price",""); assert "NaN" not in g.inner_text("#bill") and "Infinity" not in g.inner_text("#bill"); print("zero case:",g.inner_text("#verdict"))
    assert not err,err
    print(n,"rankings, no script errors")
