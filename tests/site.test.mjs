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

test('version box shows the version, snapshot, unverified count and next refresh', async () => {
  assert.match(guide.VER, /^v\d+\.\d+$/);
  const box = guide.renderVersionBox();
  const unverified = models.filter((model) => /UNVERIFIED/.test(model.evidenceNote)).length;
  for (const part of [guide.VER, guide.SNAPSHOT, `${unverified} of ${models.length} models`, 'Next refresh']) {
    assert.ok(box.includes(part), 'version box is missing ' + part);
  }

  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('Evidence reviewed ' + guide.SNAPSHOT), 'hero review date and version box disagree');
});

test('header has the all-sites link, repository link and three-way theme chooser', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /href="https:\/\/btaira\.github\.io\/ai-github-pages\/"/);
  assert.match(html, /href="https:\/\/github\.com\/btaira\/ai-models-guide"/);
  for (const theme of ['light', 'dark', 'auto']) assert.ok(html.includes(`<option value="${theme}"`), theme);
  assert.doesNotMatch(html, /prefers-color-scheme/, 'colors must follow data-theme, not only the device');
  // Claude's artifact viewer sets color-scheme inline on <html>, which beats a normal rule.
  for (const theme of ['light', 'dark']) {
    assert.ok(html.includes(`:root[data-theme="${theme}"] { color-scheme: ${theme} !important; }`), theme + ' must override the viewer');
  }
});
