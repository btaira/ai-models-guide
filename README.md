# AI Model Evidence Guide

A static, evidence-based guide to current AI model capabilities and training-data transparency. It distinguishes open weights from inspectable corpora, links primary model disclosures and corpus artifacts, and includes an interactive requirement-based advisor.

**[Open the page](https://btaira.github.io/ai-models-guide/)** · the same page is kept as a private Claude artifact.

## Versions

The box at the top of the page shows the version, the data snapshot date, how many models have an unverified training-data disclosure, and the next refresh. Its text is in `index.html`. On each change, update the version there, in the footer and in the `app.mjs?v=` address, because GitHub Pages lets browsers reuse files for 10 minutes. The tests fail if these, the snapshot date or the unverified count disagree.

- **Minor (v1.0 → v1.1):** a data refresh, a fix, or a small change.
- **Major (v1.x → v2.0):** a redesign, or a section added or removed.

The [commit history](https://github.com/btaira/ai-models-guide/commits/main/) is the changelog: one commit per version, titled `v1.1: what changed`. Every update goes to both GitHub and the Claude artifact.

## Development

Run locally:

```powershell
python -m http.server 4173
```

Then open `http://127.0.0.1:4173`.

Run the advisor and evidence-contract tests:

```powershell
node --test tests/site.test.mjs
```

Audit every clickable source link and page anchor:

```powershell
node scripts/check-links.mjs
```

Some publishers block automated TLS or bot clients even when the page opens normally in a browser. Review any reported transport failure in a browser before replacing an evidence link.
