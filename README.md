# Model guide

Which AI model should I pick? One page with the score, cost, speed, license and training-data evidence for 27 models, 59 leaderboard rankings, and a monthly bill that compares cloud models with a ZBook.

**[Open the page](https://btaira.github.io/ai-models-guide/)** · the same page is kept as a private Claude artifact.

It merges three sites: this repo's AI Model Evidence Guide, AI Cost Index (retired December 31, 2026) and [AI Leaderboard Roundup](https://github.com/btaira/ai-leaderboard-roundup), which is no longer refreshed.

## Files

| File | What it is |
|---|---|
| `index.html` | The page. Built, so do not edit it by hand |
| `src/data.py` | Scores, costs, prices, home speeds and training-data ratings. Most updates happen here |
| `src/build.py`, `src/app.js`, `src/art.py` | Page text and layout, controls, drawings |
| `src/boards.json` | The leaderboard rankings and the date they were read. A scheduled task updates this file every Sunday |
| `src/guide.json` | Training-data evidence and history from the December 25 edition |
| `v1.3.html`, `app.mjs` | The December 25 edition, kept for its infographic, lineage and research methods |

## Versions

The box at the top shows the version, the date the numbers were read, and how many training-data ratings are unconfirmed.

- **Minor (v2.0 → v2.1):** a data refresh, a fix, or a small change.
- **Major (v2.x → v3.0):** a redesign, or a section added or removed.

The [commit history](https://github.com/btaira/ai-models-guide/commits/main/) is the changelog: one commit per version, titled `v2.1: what changed`. Every update goes to both GitHub and the Claude artifact.

## Build and test

The build needs Python with the painter and page shell from the `brent-infographic-style` skill (v11), which are not in this repo.

```
cd src
PYTHONPATH=PATH_TO_SKILL/scripts python3 build.py
cd ..
node --test tests/site.test.mjs
python3 tests/controls.py
node scripts/check-links.mjs
```

`controls.py` clicks every control and needs Playwright and Chrome. `build.py` stops if a count written in the page text no longer matches the data. Some publishers block automated link checks, so open a reported failure in a browser before replacing the link.

## Known gaps

- Six training-data ratings are unconfirmed. Muse Ember 1.1 and Qwen4 35B-A3B are not reviewed yet.
- Home speeds come from mini PCs with the same chip, not from a ZBook.
- A few rows of the Artificial Analysis table could not be read, so a best buy could still be beaten by one of them.
