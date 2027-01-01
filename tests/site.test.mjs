import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';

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

test('link audit covers the page a reader opens and the page each figure is read from', async () => {
  const { collectRankingLinks } = await import('../scripts/check-links.mjs');
  const fixture = [
    { url: 'https://a.example', cards: [{}, { url: 'https://a.example/card' }, { url: 'https://a.example/card', data: 'https://a.example/data.csv' }] },
    { url: 'https://b.example', cards: [{ data: 'https://b.example/list' }, {}] }
  ];
  assert.deepEqual(collectRankingLinks(fixture), {
    reader: ['https://a.example', 'https://b.example', 'https://a.example/card'],
    data: ['https://a.example', 'https://a.example/card', 'https://a.example/data.csv', 'https://b.example/list', 'https://b.example']
  });

  const { sources } = JSON.parse(await readFile(new URL('../src/boards.json', import.meta.url), 'utf8'));
  const { data } = collectRankingLinks(sources);
  assert.ok(data.includes('https://epoch.ai/data/eci_scores.csv'), 'Epoch CSV');
  assert.ok(data.includes('https://arena.ai/leaderboard/text/coding?rankBy=models'), 'Arena override');
  for (const s of sources) for (const c of s.cards) assert.ok(data.includes(c.data || c.url || s.url), c.t);
});

test('a refresh moves a change date only when the order of names changes', async () => {
  const { checkRefresh } = await import('../scripts/check-refresh.mjs');
  const card = (rows, upd, more) => ({ t: 'Board', rows, upd, ...more });
  const file = (read, ...cards) => ({ read, sources: [{ name: 'Lab', cards }] });
  const rows = [['A', 3], ['B', 2], ['C', 1]];
  const before = file('Dec 27, 2026', card(rows, '≤ Nov 30, 2026'));
  const run = (newRows, upd, more) => checkRefresh(before, file('Jan 3, 2027', card(newRows, upd, more)));
  const entrant = [['A', 3], ['D', 2.5], ['B', 2]], move = [['B', 4], ['A', 3], ['C', 1]], values = [['A', 9], ['B', 2], ['C', 1]];

  for (const [name, changed] of [['new entrant', entrant], ['move', move]]) {
    assert.deepEqual(run(changed, 'Jan 3, 2027').problems, [], name);
    assert.match(run(changed, '≤ Nov 30, 2026').problems[0], /Board.*should be Jan 3, 2027/, name + ' left the old date');
  }
  assert.deepEqual(run(values, '≤ Nov 30, 2026').problems, [], 'value-only change');
  assert.match(run(values, 'Jan 3, 2027').problems[0], /Board.*should be ≤ Nov 30, 2026/, 'value-only change moved the date');
  assert.deepEqual(run(rows, '≤ Nov 30, 2026', { note: 'Carried from last week.', conf: '~60%' }).problems, [], 'carried rows');
  assert.match(run(rows, 'Nov 30, 2026').problems[0], /should be ≤ Nov 30, 2026/, 'a historical date keeps its wording');
  assert.deepEqual(checkRefresh(before, { ...before, read: 'Jan 3, 2027' }), { problems: [], changes: [] }, 'zero changes');
  assert.match(checkRefresh(before, file('Jan 3, 2027', ...before.sources[0].cards, card(rows, 'Jan 3, 2027', { t: 'New' }))).problems[0], /cards/, 'an added card');

  assert.deepEqual(run(move, 'Jan 3, 2027').changes, ['Lab, Board: new #1 B (was A)\n  was A 3, B 2, C 1\n  now B 4, A 3, C 1']);
  assert.deepEqual(run(entrant, 'Jan 3, 2027').changes, ['Lab, Board: in D; out C\n  was A 3, B 2, C 1\n  now A 3, D 2.5, B 2']);
  assert.deepEqual(run(values, '≤ Nov 30, 2026').changes, ['Lab, Board: values only\n  was A 3, B 2, C 1\n  now A 9, B 2, C 1']);
});

test('a weekly refresh may only touch the rankings, the chart figures, the version line and the built page', async () => {
  const { checkScope } = await import('../scripts/check-refresh.mjs');
  const script = 'VERSION = "v2.9"\nbody\n', titles = ['v2.9: refresh', 'v2.10 notes', 'v2.8: fix'];
  const files = ['index.html', 'src/aa.json', 'src/boards.json', 'src/build.py'];
  assert.deepEqual(checkScope({ files, before: script, after: 'VERSION = "v2.10"\nbody\n', titles: ['v2.9: refresh'] }), []);
  assert.match(checkScope({ files, before: script, after: 'VERSION = "v2.10"\nbody\n', titles })[0], /already used/);
  assert.match(checkScope({ files, before: script, after: 'VERSION = "v3.0"\nbody\n', titles: [] })[0], /v2\.10/);
  assert.match(checkScope({ files, before: script, after: 'VERSION = "v2.10"\nother\n', titles: [] })[0], /more than the version line/);
  assert.match(checkScope({ files: [...files, 'src/data.py'], before: script, after: 'VERSION = "v2.10"\nbody\n', titles: [] })[0], /src\/data\.py/);
});

test('copies count as synchronized only when the build, the live page and the artifact are the same file', async () => {
  const { compareCopies } = await import('../scripts/check-copies.mjs');
  const [a, b] = ['a'.repeat(64), 'b'.repeat(64)];
  assert.equal(compareCopies({ build: a, live: a, artifact: a }).status, 'SYNCHRONIZED');
  assert.equal(compareCopies({ build: a, live: b, artifact: a }).status, 'MISMATCH');
  assert.equal(compareCopies({ build: a, live: a, artifact: b }).status, 'MISMATCH');
  assert.equal(compareCopies({ build: a, live: a }).status, 'UNVERIFIED');
  assert.equal(compareCopies({ build: a, artifact: a }).status, 'UNVERIFIED');
  assert.equal(compareCopies({ build: a, live: b }).status, 'MISMATCH', 'a known difference outranks a missing reading');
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
const source = JSON.parse(await readFile(new URL('../src/boards.json', import.meta.url), 'utf8'));
const charts = JSON.parse(await readFile(new URL('../src/aa.json', import.meta.url), 'utf8'));
const buildVersion = (await readFile(new URL('../src/build.py', import.meta.url), 'utf8')).match(/^VERSION = "(v\d+\.\d+)"$/m)[1];

// Every difference between boards.json and the copy of it inside the built page. Empty means the page is fresh.
function staleRankings(file, built) {
  const found = [];
  const same = (where, want, got) => {
    if (!isDeepStrictEqual(got, want)) found.push(`${where}: boards.json has ${JSON.stringify(want)}, the page has ${JSON.stringify(got)}`);
  };
  same('read date', file.read, built.read);
  const names = file.sources.map((s) => s.name.replace(' (SEAL)', '')); // the page shortens this one name
  same('sources in order', names, built.boards.map((b) => b.n));
  for (const [i, s] of file.sources.entries()) {
    const b = built.boards.find((x) => x.n === names[i]);
    if (!b) continue;
    same(`${s.name}, link`, s.url, b.url);
    same(`${s.name}, tag`, s.tag, b.tag);
    same(`${s.name}, text`, s.desc, [b.d, b.more].filter(Boolean).join(' '));
    same(`${s.name}, cards in order`, s.cards.map((c) => c.t), b.cards.map((c) => c.t));
    for (const c of s.cards) {
      const p = b.cards.find((x) => x.t === c.t);
      if (!p) continue;
      const want = {
        rows: c.rows, conf: c.conf, date: c.date, note: c.note, max: c.max, inv: Boolean(c.inv), url: c.url ?? s.url,
        skill: c.tally !== false, upd: c.upd, m: c.metric, pre: c.pre ?? '', unit: c.unit ?? ''
      };
      const got = { ...p, rows: p.rows.map((r) => r.slice(0, 2)), inv: Boolean(p.inv) };
      for (const key of Object.keys(want)) same(`${s.name}, ${c.t}, ${key}`, want[key], got[key]);
    }
  }
  return found;
}

test('version row is in the page and agrees with the data and the footer', () => {
  const row = page.match(/<div class="verbar"[^>]*>(.*?)<\/div>/)[1];
  const version = row.match(/<span class="vb-ver">(v\d+\.\d+)<\/span>/)[1];
  const unconfirmed = data.models.filter((m) => m.q).length;
  assert.ok(row.includes(`${unconfirmed} of ${data.models.length} training-data ratings are unconfirmed`));
  assert.equal(version, buildVersion, 'the header is not the version in src/build.py: rebuild');
  assert.ok(page.includes(`<span id="ver">${buildVersion}</span>`), 'footer version differs');
  assert.ok(page.includes(`for ${data.models.length} AI models`), 'model count in the intro is out of date');
  assert.doesNotMatch(page, /<script[^>]*\bsrc=/, 'a separate script file could be served stale');
});

test('a best buy is a model that no cheaper model matches, listed here or not', () => {
  const scored = data.models.filter((m) => m.s !== null);
  const beats = (a, b) => a.c <= b.c && a.s >= b.s && (a.c < b.c || a.s > b.s);
  const unlisted = charts.models.rows.filter(([, , , cost, top], i) => top && cost && !data.aa.models.rows[i][5]).map(([n, , s, c]) => ({ n, s: Math.round(s), c }));
  for (const m of scored) {
    const better = [...scored, ...unlisted].filter((x) => beats(x, m));
    if (m.front) assert.deepEqual(better, [], m.n + ' is beaten');
    else assert.ok(beats(m.beat, m) && better.some((x) => x.n.startsWith(m.beat.n) && x.s === m.beat.s), m.n + ' names no model that beats it');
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

test('every open-weights model links to its Hugging Face card, and no other model does', () => {
  for (const m of data.models) {
    if (m.acc.startsWith('Open')) assert.match(m.hf ?? '', /^https:\/\/huggingface\.co\/[\w.-]+\/[\w.-]+$/, m.n);
    else assert.equal(m.hf, undefined, m.n);
  }
  const links = data.models.flatMap((m) => m.hf ?? []);
  assert.equal(new Set(links).size, links.length, 'two models share a card');
  assert.ok(page.includes(`${links.length} models here have a Hugging Face card`), 'count in the page text');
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

test('the page holds exactly the rankings in boards.json', () => {
  assert.deepEqual(staleRankings(source, data), [], 'the page is stale: rebuild it');
});

test('an edit to boards.json without a rebuild is caught', () => {
  // [what the message must name, the edit]
  const edits = [
    ['Intelligence Index, rows', (s) => { s[0].cards[0].rows[0][1] += 1; }],
    ['Intelligence Index, rows', (s) => { s[0].cards[0].rows.reverse(); }],
    ['Intelligence Index, rows', (s) => { s[0].cards[0].rows[4][0] = 'New Model'; }],
    ['Intelligence Index, rows', (s) => { s[0].cards[0].rows.pop(); }],
    ['Scale Labs (SEAL), cards in order', (s) => { s[2].cards.pop(); }],
    ['Scale Labs (SEAL), cards in order', (s) => { s[2].cards.push({ ...s[2].cards[0], t: 'New board' }); }],
    ['Scale Labs (SEAL), cards in order', (s) => { s[2].cards.reverse(); }],
    ['sources in order', (s) => { s.reverse(); }],
    ['Text (overall), conf', (s) => { s[6].cards[0].conf = '~1%'; }],
    ['Text (overall), date', (s) => { s[6].cards[0].date = 'Undated'; }],
    ['Text (overall), note', (s) => { s[6].cards[0].note += ' Carried.'; }],
    ['Text (overall), max', (s) => { s[6].cards[0].max += 1; }],
    ['Cheapest frontier model, inv', (s) => { s[0].cards[1].inv = 0; }],
    ['(HSS), url', (s) => { s[2].cards[0].url += '?new'; }],
    ['Intelligence Index, skill', (s) => { s[0].cards[0].tally = false; }],
    ['Intelligence Index, upd', (s) => { s[0].cards[0].upd = 'Jan 1, 2000'; }],
    ['ARC Prize, text', (s) => { s[3].desc += ' New prize announced.'; }]
  ];
  for (const [named, edit] of edits) {
    const copy = structuredClone(source);
    edit(copy.sources);
    assert.ok(staleRankings(copy, data).some((line) => line.includes(named)), `${named} changed and nothing noticed`);
  }
  assert.ok(staleRankings({ ...source, read: 'Jan 1, 2000' }, data).some((line) => line.startsWith('read date')));
});

test('the two cost charts hold exactly the figures in aa.json, with the credit Artificial Analysis asks for', () => {
  assert.equal(data.aa.read, charts.read, 'the page is stale: rebuild it');
  assert.deepEqual(data.aa.models.rows.map((r) => r.slice(0, 5)), charts.models.rows, 'the page is stale: rebuild it');
  assert.deepEqual(data.aa.agents, charts.agents, 'the page is stale: rebuild it');
  for (const part of ['models', 'agents']) {
    assert.match(charts[part].index, /^v\d+(\.\d+)*$/);
    assert.ok(page.includes(`href="${charts[part].url}"`), 'link to the source page of ' + part);
  }
  for (const [, , , , , key] of data.aa.models.rows) assert.ok(!key || data.models.some((m) => m.n === key), key);
});

test('the podium drawing, its description and the page agree on the number of skill boards', () => {
  const skill = source.sources.flatMap((s) => s.cards).filter((c) => c.tally !== false).length;
  const fair = page.match(/<svg id="fair".*?<\/svg>/s)[0];
  assert.ok(fair.includes(`>first places on ${skill} skill boards</text>`), 'caption');
  assert.ok(fair.includes(`how many of ${skill} skill boards`), 'description for screen readers');
  assert.ok(page.includes(`${skill} of them test skill`), 'page text');
});
