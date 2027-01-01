# Model guide

Which AI model should I pick? One page with the score, cost, speed, license and training-data evidence for 28 models, 59 leaderboard rankings, charts of every model and coding agent on Artificial Analysis by score and cost, and a monthly bill that compares cloud models with a ZBook.

**[Open the page](https://btaira.github.io/ai-models-guide/)** · the same page is kept as a private Claude artifact.

It merges three sites: this repo's AI Model Evidence Guide, AI Cost Index (retired December 31, 2026) and [AI Leaderboard Roundup](https://github.com/btaira/ai-leaderboard-roundup), which is no longer refreshed.

## Files

| File | What it is |
|---|---|
| `index.html` | The page. Built, so do not edit it by hand |
| `src/data.py` | Scores, costs, prices, home speeds, training-data ratings and Hugging Face addresses. Most updates happen here |
| `src/build.py`, `src/app.js`, `src/art.py` | Page text and layout, controls, drawings |
| `src/boards.json` | The leaderboard rankings and the date they were read. A scheduled task updates this file every Sunday |
| `src/aa.json` | Score and cost of every model and coding agent on Artificial Analysis. `scripts/read_aa.py` rewrites it every Sunday |
| `src/guide.json` | Training-data evidence and history from the December 25 edition |
| `tests/` | `site.test.mjs` checks the data, `controls.py` clicks the page, `fixtures.py` rehearses ranking changes, `test_read_aa.py` checks the reader |
| `scripts/` | `read_aa.py` reads the two cost charts, `check-refresh.mjs` checks the weekly rules, `check-links.mjs` the links, `check-copies.mjs` the published copies |
| `v1.3.html`, `app.mjs` | The December 25 edition, kept for its infographic, lineage and research methods |

## Versions

The box at the top shows the version, the date the numbers were read, and how many training-data ratings are unconfirmed.

- **Minor (v2.0 → v2.1):** a data refresh, a fix, or a small change.
- **Major (v2.x → v3.0):** a redesign, or a section added or removed.

The [commit history](https://github.com/btaira/ai-models-guide/commits/main/) is the changelog: one commit per version, titled `v2.1: what changed`. Every update goes to both GitHub and the Claude artifact.

## Build and test

The build needs Python with the painter and page shell from the `brent-infographic-style` skill (v11), which are not in this repo. v2.5 was built with Python 3.13, numpy 2.5.3, opencv-python-headless 5.0.0, Pillow 13.0.0 and these two files:

| Helper | SHA-256 |
|---|---|
| `page_kit.py` (also needs the skill's `assets/fonts`) | `301294fa4fdc0a71b893ca9c7e8338b908a7392a77788d1af83d5492eac76550` |
| `watercolor.py` | `a43c8ceba22fff930e010243e602a87c32d4c3ab6eebd83d89396be0f611492c` |

**Before editing,** build the untouched source. `git diff` should show nothing. If it shows a change, a helper or library is different from last time, so look at the page before publishing it.

```
cd src
PYTHONPATH=PATH_TO_SKILL/scripts python3 build.py
cd ..
git diff --stat
```

**After editing,** build again the same way, then run:

```
node --test tests/site.test.mjs
python3 -m unittest discover -s tests
python3 tests/controls.py
node scripts/check-refresh.mjs      # weekly rankings refresh only, before the commit
node scripts/check-links.mjs        # needs the web
PYTHONPATH=PATH_TO_SKILL/scripts python3 tests/fixtures.py      # after changing the build, tests or drawings
```

**After publishing,** `node scripts/check-copies.mjs ARTIFACT_SHA256` compares the build, the live page and the Claude artifact. Call the copies synchronized only when it says so.

`controls.py` clicks every control and needs Playwright, with Chrome or Playwright's own Chromium. `site.test.mjs` fails if `index.html` was not rebuilt after an edit. `build.py` stops if a count written in the page text no longer matches the data. Some publishers block automated link checks, so open a reported failure in a browser before replacing the link.

## Known gaps

- Seven training-data ratings are unconfirmed. Grok 5 is an invited beta and its model card is not out yet. Muse Ember 1.1 and Qwen4 35B-A3B are not reviewed yet.
- Home speeds come from mini PCs with the same chip, not from a ZBook.
- The model list keeps its scores and costs from December 31, 2026, while the two cost charts are read every week. `build.py` prints a CHECK line for each model where they no longer agree.
- The cost charts follow the [Artificial Analysis rules for reuse](https://artificialanalysis.ai/brand-kit): values unaltered, metric names and version kept, credit inside the chart. They allow rebuilt charts but not bulk copies of the data, so `src/aa.json` holds only what is plotted.
