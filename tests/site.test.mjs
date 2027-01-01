import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import * as guide from '../app.mjs';

const { models, foundationalModels, recommendModel } = guide;

test('link audit includes generated model links and detects missing page anchors', async () => {
  let audit;
  try {
    audit = await import('../scripts/check-links.mjs');
  } catch {
    audit = {};
  }

  assert.equal(typeof audit.collectLinks, 'function');
  assert.equal(typeof audit.findMissingAnchors, 'function');

  const html = '<link rel="preconnect" href="https://fonts.example"><a href="#models">Models</a><a href="https://example.com/method">Method</a><section id="models"></section>';
  const fixtureModels = [{
    primaryUrl: 'https://example.com/primary',
    corpusUrl: 'https://example.com/corpus',
    researchUrl: 'https://example.com/research',
    aaUrl: 'https://example.com/score'
  }];

  assert.deepEqual(audit.collectLinks(html, fixtureModels), [
    '#models',
    'https://example.com/method',
    'https://example.com/primary',
    'https://example.com/corpus',
    'https://example.com/research',
    'https://example.com/score'
  ]);
  assert.deepEqual(audit.findMissingAnchors(html), []);
  assert.deepEqual(audit.findMissingAnchors('<a href="#missing">Missing</a>'), ['#missing']);
});

test('advisor exposes every requirement as a visible button', () => {
  assert.equal(typeof guide.renderAdvisorChoices, 'function');

  const markup = guide.renderAdvisorChoices();
  const buttonCount = (markup.match(/<button\b/g) ?? []).length;

  assert.equal(buttonCount, 8);
  assert.doesNotMatch(markup, /<select\b/);
  for (const priority of [
    'knowledge-work',
    'coding',
    'provenance',
    'open-frontier',
    'open-engineering',
    'multilingual',
    'multimodal',
    'budget'
  ]) {
    assert.match(markup, new RegExp(`data-priority="${priority}"`));
  }
});

test('provenance research selects a model with an inspectable corpus', () => {
  const result = recommendModel('provenance');

  assert.equal(result.id, 'olmo-3');
  assert.equal(result.transparency, 'Full corpus');
  assert.match(result.corpusUrl, /^https:\/\//);
});

test('frontier open-weight work selects the strongest independently benchmarked option', () => {
  const result = recommendModel('open-frontier');

  assert.equal(result.id, 'kimi-k3-1-pro');
  assert.equal(result.aaScore, 43);
});

test('agentic knowledge work selects the current independent leader', () => {
  const result = recommendModel('knowledge-work');

  assert.equal(result.id, 'claude-opus-5-6');
  assert.equal(result.aaScore, 65);
});

test('a full-corpus claim always provides a corpus or reconstruction link', () => {
  const transparentModels = models.filter((model) => model.transparency === 'Full corpus');

  assert.ok(transparentModels.length >= 2);
  for (const model of transparentModels) {
    assert.match(model.corpusUrl, /^https:\/\//, model.name + ' is missing a corpus link');
  }
});

test('every model distinguishes evidence from inference and cites a primary source', () => {
  assert.ok(models.length >= 10);
  for (const model of models) {
    assert.ok(['Full corpus', 'Categories only', 'Minimal disclosure'].includes(model.transparency));
    assert.match(model.primaryUrl, /^https:\/\//, model.name + ' is missing a primary source');
    assert.ok(model.evidenceNote.length > 20, model.name + ' needs an evidence note');
  }
});

test('every current model maps to at least one foundational model it descends from', () => {
  assert.ok(foundationalModels.length >= 10);
  const foundationalIds = new Set(foundationalModels.map((model) => model.id));

  for (const model of models) {
    assert.ok(Array.isArray(model.lineage) && model.lineage.length > 0, model.name + ' needs a foundational lineage');
    for (const ancestorId of model.lineage) {
      assert.ok(foundationalIds.has(ancestorId), model.name + ' lineage references unknown id ' + ancestorId);
    }
    assert.ok(model.lineageNote.length > 20, model.name + ' needs a lineage note');
  }
});

test('v1.3 page: version row is in the HTML itself and agrees with the data, footer and script address', async () => {
  const html = await readFile(new URL('../v1.3.html', import.meta.url), 'utf8');
  const row = html.match(/<div class="verbar"[^>]*>(.*?)<\/div>/)[1];
  const version = row.match(/<span class="vb-ver">v(\d+\.\d+)<\/span>/)[1];
  const snapshot = row.match(/Data snapshot (\w+ \d+, \d{4})/)[1];
  const unverified = models.filter((model) => model.evidenceNote.startsWith('UNVERIFIED')).length;

  assert.ok(row.includes(`${unverified} of ${models.length} models:`), 'unverified count is out of date');
  assert.match(row, /Older edition.*href="https:\/\/btaira\.github\.io\/ai-models-guide\/"/);
  assert.ok(html.includes('Evidence reviewed ' + snapshot), 'hero review date and version row disagree');
  assert.ok(html.includes(`<span id="ver">v${version}</span>`), 'footer version differs');
  // GitHub Pages lets browsers reuse files for 10 minutes, so each version needs its own script address.
  assert.ok(html.includes(`src="./app.mjs?v=${version}"`), 'script address must carry the version');
});

test('v1.3 page: header has the all-sites link, repository link and three-way theme chooser', async () => {
  const html = await readFile(new URL('../v1.3.html', import.meta.url), 'utf8');
  assert.match(html, /href="https:\/\/btaira\.github\.io\/ai-github-pages\/"/);
  assert.match(html, /href="https:\/\/github\.com\/btaira\/ai-models-guide"/);
  for (const theme of ['light', 'dark', 'auto']) assert.ok(html.includes(`<option value="${theme}"`), theme);
  assert.doesNotMatch(html, /prefers-color-scheme/, 'colors must follow data-theme, not only the device');
  // Claude's artifact viewer sets color-scheme inline on <html>, which beats a normal rule.
  for (const theme of ['light', 'dark']) {
    assert.ok(html.includes(`:root[data-theme="${theme}"] { color-scheme: ${theme} !important; }`), theme + ' must override the viewer');
  }
});

// Current page. Its data is the one JSON line that starts with const DATA=.
const page = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const data = JSON.parse(page.match(/^const DATA=(\{.*\});$/m)[1]);

test('version row is in the page and agrees with the data and the footer', () => {
  const row = page.match(/<div class="verbar"[^>]*>(.*?)<\/div>/)[1];
  const version = row.match(/<span class="vb-ver">(v\d+\.\d+)<\/span>/)[1];
  const unconfirmed = data.models.filter((m) => m.q).length;
  assert.ok(row.includes(`${unconfirmed} of ${data.models.length} training-data ratings are unconfirmed`));
  assert.ok(page.includes(`<span id="ver">${version}</span>`), 'footer version differs');
  assert.ok(page.includes(`for ${data.models.length} AI models`), 'model count in the intro is out of date');
  assert.doesNotMatch(page, /<script[^>]*\bsrc=/, 'a separate script file could be served stale');
});

test('a best buy is a model that no cheaper listed model matches', () => {
  const scored = data.models.filter((m) => m.s !== null);
  const beats = (a, b) => a.c <= b.c && a.s >= b.s && (a.c < b.c || a.s > b.s);
  for (const m of scored) {
    if (m.front) assert.ok(!scored.some((x) => beats(x, m)), m.n + ' is beaten');
    else assert.ok(beats(scored.find((x) => x.n === m.beat), m), m.n + ' names no model that beats it');
  }
  assert.ok(page.includes(`<dt>${scored.filter((m) => m.front).length} best buys</dt>`));
});

test('every training-data rating has evidence and a source link', () => {
  for (const m of data.models) {
    if (m.tr === 'Not reviewed') { assert.ok(!m.ev, m.n); continue; }
    assert.ok(['Full corpus', 'Partly published', 'Categories only', 'Minimal disclosure'].includes(m.tr), m.n);
    assert.ok(m.ev.corpus.length > 20 && m.ev.note.length > 20, m.n);
    assert.ok(m.ev.links.length && m.ev.links.every(([url]) => url.startsWith('https://')), m.n);
  }
});

test('header has the shared links and a theme chooser that wins over the viewer', () => {
  assert.match(page, /href="https:\/\/btaira\.github\.io\/ai-github-pages\/"/);
  assert.match(page, /href="https:\/\/github\.com\/btaira\/ai-models-guide"/);
  for (const theme of ['light', 'dark', 'auto']) assert.ok(page.includes(`<option value="${theme}"`), theme);
  for (const theme of ['light', 'dark']) assert.ok(page.includes(`:root[data-theme="${theme}"]{color-scheme:${theme}!important}`), theme);
});

test('every ranking has a source, a confidence and rows, and the page counts them right', () => {
  const cards = data.boards.flatMap((b) => b.cards);
  for (const c of cards) {
    assert.match(c.url, /^https:\/\//, c.t);
    assert.match(c.conf, /\d+%/, c.t);
    assert.ok(c.rows.length >= 1 && c.rows.every(([name, value]) => name && Number.isFinite(value)), c.t);
  }
  assert.ok(page.includes(`${cards.length} rankings from ${data.boards.length} sources`));
});

test('no link points at a retired site', () => {
  assert.doesNotMatch(page, /href="[^"]*ai-cost-index/);
});

test('the rankings date on the page is the date in boards.json, never typed by hand', async () => {
  const { read } = JSON.parse(await readFile(new URL('../src/boards.json', import.meta.url), 'utf8'));
  const script = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(script, /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, 20\d\d/);
  assert.ok(page.includes(`"read": "${read}"}`));
});
