const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = v => '$' + v.toFixed(2);
const L = DATA.models, by = Object.fromEntries(L.map(m => [m.n, m]));
const isOpen = m => m.acc.startsWith('Open');
const says = { 'Full corpus': 'Full training corpus published', 'Partly published': 'Much of its training data is published', 'Categories only': 'Names its data types only', 'Minimal disclosure': 'Says little about its training data', 'Not reviewed': 'Training data not reviewed yet' };
const nameBtn = n => `<button class="nm" type="button" data-model="${esc(n)}">${esc(n)}</button>`;

const hfLink = (url, name, text) => `<a class="hf" href="${esc(url)}" aria-label="${esc(text)}, ${esc(name)}">${esc(text)}</a>`;

/* Pick: each priority is one plain rule over the joined list */
const board = t => DATA.boards.find(b => b.n === 'SemiAnalysis GDPx').cards.find(c => c.t === t);
const viaBoard = t => ({ list: () => board(t).rows.filter(r => r[2]).map(r => by[r[2]]), show: m => board(t).rows.find(r => r[2] === m.n)[1] + '%', card: board(t) });
const up = k => (a, b) => (a[k] ?? 1e9) - (b[k] ?? 1e9), down = k => (a, b) => (b[k] ?? -1) - (a[k] ?? -1);
const score = m => m.s == null ? 'Not scored' : 'Score ' + m.s;
const RULES = [
  { k: 'best', l: 'Best overall', why: 'Highest score', list: () => L.filter(m => m.s != null).sort(down('s')), show: score },
  { k: 'value', l: 'Best value', why: 'Lowest cost among models scoring 50 or more', list: () => L.filter(m => m.s >= 50).sort(up('c')), show: m => usd(m.c) },
  { k: 'quick', l: 'Fastest', why: 'Least time per task among models scoring 50 or more', list: () => L.filter(m => m.s >= 50).sort(up('t')), show: m => m.t + ' min' },
  { k: 'code', l: 'Agentic coding', why: 'Best on GDPx software engineering', ...viaBoard('Software engineering') },
  { k: 'hw', l: 'Hardware design', why: 'Best on GDPx hardware design', ...viaBoard('Hardware design') },
  { k: 'home', l: 'Runs on my ZBook', why: 'Highest score among models that fit in 96 GB', list: () => L.filter(m => m.home).sort(down('s')), show: score, line: m => `${m.home[0]} GB, about ${m.home[1]} tokens a second` },
  { k: 'open', l: 'Open weights', why: 'Highest score with weights you can download', list: () => L.filter(isOpen).sort(down('s')), show: score },
  { k: 'mit', l: 'MIT or Apache license', why: 'Highest score under a standard open license', list: () => L.filter(m => /MIT|Apache/.test(m.acc)).sort(down('s')), show: score },
  { k: 'data', l: 'Inspectable training data', why: 'Training data you can download or rebuild', list: () => L.filter(m => m.tr === 'Full corpus'), show: score }];
$('presets').innerHTML = RULES.map((r, i) => `<label><input type="radio" name="rule" id="rule-${r.k}" value="${r.k}"${i === 1 ? ' checked' : ''}>${r.l}</label>`).join('');
const picks = () => {
  const r = RULES.find(x => $('rule-' + x.k).checked), cap = +$('cap').value || 0;
  const fit = r.list().filter(m => (!cap || (m.c != null && m.c <= cap)) && (!$('openonly').checked || isOpen(m)));
  $('why').textContent = r.why + (cap ? `, up to $${cap} a task` : '') + ($('openonly').checked && r.k !== 'open' ? ', open weights' : '');
  $('picks').innerHTML = fit.slice(0, 3).map(m => `<li>${nameBtn(m.n)}<span class="big1">${r.show(m)}</span><span>${r.line ? r.line(m) : m.s == null ? 'No score or cost on Artificial Analysis' : [r.show === score ? '' : score(m), r.k === 'value' ? '' : usd(m.c) + ' a task', r.k === 'quick' ? '' : m.t + ' min'].filter(Boolean).join(', ')}</span><span class="on">${esc(m.acc)}. ${says[m.tr]}.</span></li>`).join('') || '<li class="empty">Nothing fits. Raise the spending limit or allow closed models.</li>';
  const out = r.card ? r.card.rows.filter(x => !x[2]) : [];
  $('skip').textContent = out.length ? `Also in this top 5 but not in the list: ${out.map(x => `${x[0]}, ${x[1]}%`).join('; ')}.` : cap && fit.length < 3 ? 'Models with no published cost are left out when you set a limit.' : '';
};

/* Compare: score against cost, cost on a log scale */
const TAG = { 'GPT-6 Luna': [12, 5, 'start'], 'Muse Ember 1.1': [0, -14, 'middle'], 'Mistral 5 Nano': [12, 5, 'start'], 'Qwen4 35B-A3B': [-12, 5, 'end'], 'Inkling 2 Mini': [12, 5, 'start'], 'Nemotron 3.5 Super VL': [12, 6, 'start'], 'GPT-6.1 Terra': [-11, 8, 'end'], 'GPT-6.2 Sol': [-11, -4, 'end'], 'Gemini 4 Helium': [0, -14, 'middle'], 'Claude Sonnet 5.6': [-6, 27, 'end'], 'GPT-6.3 Astra': [-13, -5, 'end'], 'Claude Opus 5.6': [-11, -9, 'end'], 'Claude Fable 5.2': [4, -13, 'middle'], 'Grok 4.7': [0, 23, 'middle'], 'GLM-5.4': [0, 23, 'middle'], 'Muse Glimmer 1.5': [0, 23, 'middle'] };
const nick = n => n.replace(/^(Claude|Gemini 4|Muse) /, '').replace(' 3.5 Super VL', '').replace(/^GPT-[\d.]+ /, '');
const draw = () => {
  const s = $('plot'), W = s.clientWidth, H = s.clientHeight;
  if (!W) return;
  const l = 34, r = 26, t = 30, b = 50, lo = Math.log10(.06), hi = Math.log10(50);
  const X = c => l + (Math.log10(c) - lo) / (hi - lo) * (W - l - r), Y = v => t + (70 - v) / 60 * (H - t - b);
  const pts = L.filter(m => m.s != null), best = pts.filter(m => m.front).sort(up('c'));
  const wob = (x, y, R, k) => { let d = ''; for (let i = 0; i < 9; i++) { const a = i * .698, q = R * (1 + .13 * Math.sin(i * 2.3 + k)); d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return d + 'Z'; };
  s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  s.innerHTML = `<g style="stroke:var(--mut);stroke-width:1;opacity:.45">${[20, 30, 40, 50, 60].map(v => `<path d="M${l} ${Y(v)}H${W - r}"/>`).join('')}</g>
  <path d="${best.map((m, i) => (i ? 'L' : 'M') + X(m.c).toFixed(1) + ' ' + Y(m.s).toFixed(1)).join('')}" style="fill:none;stroke:var(--ok);stroke-width:2.5;stroke-dasharray:8 6;stroke-linecap:round"/>
  ${pts.map((m, i) => `<path class="dot" data-model="${esc(m.n)}" d="${wob(X(m.c), Y(m.s), m.front ? 9 : 7, i)}" style="fill:var(--${m.front ? 'green' : 'sheet'});stroke:var(--ink);stroke-width:1.8"><title>${esc(m.n)}: score ${m.s}, ${usd(m.c)} a task</title></path>`).join('')}
  <g class="tx">${[20, 30, 40, 50, 60].map(v => `<text x="2" y="${Y(v) + 5}">${v}</text>`).join('')}${[.1, 1, 10].map(c => `<text x="${X(c)}" y="${H - 28}" text-anchor="middle">$${c}</text>`).join('')}
  <text x="2" y="16" class="b">Score</text><text x="${W / 2}" y="${H - 6}" text-anchor="middle" class="b">Cost per task</text>
  ${pts.filter(m => TAG[m.n] && (W > 600 || !/Sonnet|GLM|35B|Inkling/.test(m.n))).map(m => { const [dx, dy, a] = TAG[m.n]; return `<text x="${X(m.c) + dx}" y="${Y(m.s) + dy + 1}" text-anchor="${a}"${m.front ? ' class="b"' : ''}>${esc(nick(m.n))}</text>`; }).join('')}</g>`;
};
new ResizeObserver(draw).observe($('plot'));

const COLS = [['n', 'Model'], ['s', 'Score'], ['c', 'Cost a task'], ['t', 'Minutes a task'], ['f', 'First token, s'], ['i', 'Tokens, $ in / out'], ['acc', 'License'], ['tr', 'Training data']];
let sort = 's', dir = -1;
const cell = v => v == null || v === '' ? '<span class="on">no data</span>' : v;
const grid = () => {
  const q = $('find').value.trim().toLowerCase();
  const rows = L.filter(m => !q || [m.n, m.dev, m.acc, m.tr, m.q ? 'unconfirmed' : ''].join(' ').toLowerCase().includes(q)).sort((a, b) => {
    const x = a[sort], y = b[sort];
    if (x == null || y == null) return (x == null) - (y == null);
    return dir * (typeof x === 'string' ? x.localeCompare(y) : x - y) || (b.s ?? 0) - (a.s ?? 0);
  });
  $('grid').tHead.innerHTML = '<tr>' + COLS.map(([k, t]) => `<th scope="col"${k === sort ? ` aria-sort="${dir > 0 ? 'ascending' : 'descending'}"` : ''}><button type="button" data-sort="${k}">${t}</button></th>`).join('') + '</tr>';
  $('grid').tBodies[0].innerHTML = rows.map(m => `<tr><th scope="row">${nameBtn(m.n)}${m.front ? ' <span class="bb">best buy</span>' : ''}</th><td>${cell(m.s)}</td><td>${cell(m.c == null ? null : usd(m.c))}</td><td>${cell(m.t)}</td><td>${cell(m.f == null ? null : Math.round(m.f))}</td><td>${cell(m.i == null ? null : `${m.i} / ${m.o}`)}</td><td>${esc(m.acc)}${m.hf ? ' ' + hfLink(m.hf, m.n, 'HF card') : ''}</td><td>${esc(m.tr)}${m.q ? ', unconfirmed' : ''}</td></tr>`).join('');
  $('shown').textContent = q ? `${rows.length} of ${L.length} models` : '';
};
$('grid').addEventListener('click', e => {
  const k = e.target.closest('[data-sort]')?.dataset.sort;
  if (!k) return;
  dir = k === sort ? -dir : k === 's' ? -1 : 1; sort = k; grid();
  $('grid').querySelector(`[data-sort="${k}"]`).focus();
});

/* One model: all three old sites on one card */
$('who').innerHTML = L.map(m => `<option>${esc(m.n)}</option>`).join('');
const card = () => {
  const m = by[$('who').value], seen = [];
  DATA.boards.forEach(b => b.cards.forEach(c => c.rows.some((r, i) => r[2] === m.n && seen.push([i + 1, c.t, b.n]))));
  seen.sort((a, b) => a[0] - b[0]);
  const n1 = seen.filter(x => x[0] === 1).length;
  const stat = (v, t) => `<span><b>${v}</b>${t}</span>`;
  $('card').innerHTML = `<div><h3>What it costs</h3>${m.s == null ? '<p>Artificial Analysis has no score or cost for this model.</p>' : `<div class="stats">${stat(m.s, 'score')}${stat(usd(m.c), 'a task')}${stat(m.t, 'minutes a task')}${stat(m.ctx, 'tokens of context')}</div><p>${m.front ? '<b>Best buy:</b> no cheaper model scores as high.' : `<b>Beaten:</b> ${esc(m.beat)} costs ${usd(by[m.beat].c)} a task and scores ${by[m.beat].s}.`}</p>`}
  <p>${m.i == null ? 'No token price here.' : `$${m.i} in and $${m.o} out per million tokens.`}</p>${m.home ? `<p>On a ZBook-class PC: ${m.home[0]} GB, about ${m.home[1]} tokens a second.</p>` : ''}<p>${esc(m.dev)}${m.set ? `, ${m.set} effort` : ''}. ${esc(m.acc)}.</p><p>${m.hf ? hfLink(m.hf, m.n, 'Model card on Hugging Face') : 'No Hugging Face card, because the weights are not published.'}</p><p class="on">Read Dec 31, 2026</p></div>
  <div><h3>Where it places</h3><p>${seen.length ? `In ${seen.length} top fives, first in ${n1}.` : 'In no top five right now.'}</p><ul>${seen.slice(0, 7).map(x => `<li><b>#${x[0]}</b> ${esc(x[1])}, ${esc(x[2])}</li>`).join('')}</ul>${seen.length > 7 ? `<details><summary>${seen.length - 7} more</summary><ul>${seen.slice(7).map(x => `<li><b>#${x[0]}</b> ${esc(x[1])}, ${esc(x[2])}</li>`).join('')}</ul></details>` : ''}<p class="on">Read ${DATA.read}. Includes cost, speed and usage boards.</p></div>
  <div><h3>What it learned from</h3><p><span class="bb" style="margin:0">${esc(m.tr)}${m.q ? ', unconfirmed' : ''}</span></p>${m.ev ? `<p>${esc(m.ev.corpus)}</p><details><summary>What the evidence shows</summary><p>${esc(m.ev.note)}</p></details><p>${m.ev.links.map(([u, t]) => `<a href="${esc(u)}">${esc(t)}</a>`).join(', ')}</p><p class="on">Read ${esc(m.ev.read)}</p>` : '<p>This guide has not checked its training data yet.</p>'}</div>`;
};
document.addEventListener('click', e => {
  const n = e.target.closest?.('[data-model]')?.dataset.model;
  if (!n) return;
  $('who').value = n; card();
  $('who').dispatchEvent(new Event('input', { bubbles: true }));
  $('model').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
});

/* Leaderboards. A card whose upd is the read date had a model enter, leave or move in this refresh. */
const moved = DATA.boards.map(b => [b.n, b.cards.filter(c => c.upd === DATA.read).length]).filter(x => x[1]);
$('moved').hidden = !moved.length;
if (moved.length) $('moved').innerHTML = `<b>${moved.reduce((n, x) => n + x[1], 0)} of ${DATA.boards.flatMap(b => b.cards).length} rankings changed order on ${esc(DATA.read)}:</b> ${moved.map(x => esc(x[0]) + '\u00a0' + x[1]).join(', ')}.`;
$('srcs').innerHTML = DATA.boards.map((b, i) => `<label><input type="radio" name="src" id="src-${i}"${i ? '' : ' checked'}>${esc(b.n)}</label>`).join('');
const show = () => {
  const b = DATA.boards[DATA.boards.findIndex((_, i) => $('src-' + i).checked)];
  $('srcd').innerHTML = `<p>${esc(b.d)} <a href="${esc(b.url)}">Open ${esc(b.n)}</a></p>${b.more ? `<details><summary>More about this source</summary><p>${esc(b.more)}</p></details>` : ''}`;
  $('cards').innerHTML = b.cards.map(c => {
    const w = v => Math.max(6, Math.min(100, (c.inv ? c.max / v : v / c.max) * 100)), low = parseInt(c.conf.replace(/\D/g, ''), 10) < 80;
    return `<article>${c.upd === DATA.read ? '<span class="bb moved">Order changed</span>' : ''}<h3>${esc(c.t)}</h3><p class="on">${esc(c.m)}</p><ol>${c.rows.map(r => `<li><i style="width:${w(r[1])}%"></i>${r[2] ? `<button class="nm" type="button" data-model="${esc(r[2])}">${esc(r[0])}</button>` : `<span>${esc(r[0])}</span>`}<b>${c.pre ? usd(r[1]) : r[1]}${esc(c.unit)}</b></li>`).join('')}</ol>
    <details><summary>What changed</summary><p>${esc(c.note)}</p></details><p class="on">${esc(c.date)}, <span class="${low ? 'conf' : ''}">${esc(c.conf)} sure</span>. <a href="${esc(c.url)}">Source</a></p></article>`;
  }).join('');
};

/* Cloud or ZBook: formula from the AI Cost Index */
const HOME = L.filter(m => m.home).sort(down('s')).map(m => [m.n, m.s, m.home[0] + ' GB', m.home[1]]).concat([['gpt-oss 120B', 'not scored', '63 GB', 53.7]]);
const bill = () => {
  const v = i => Math.max(0, +$(i).value || 0), tin = v('tin'), tout = v('tout'), hours = v('hours') || 1;
  const home = v('price') / ((v('years') || 1) * 12);
  const rows = L.filter(m => m.i != null).map(m => [m.n, tin * m.i + tout * m.o, m.s]).concat([['Your ZBook, any local model', home, null]]).sort((a, b) => a[1] - b[1]);
  const top = Math.max(1, ...rows.map(r => r[1])), money = x => '$' + (x < 10 ? x.toFixed(2) : Math.round(x).toLocaleString('en-US'));
  $('bars').innerHTML = rows.map(r => `<li${r[2] == null ? ' class="home"' : ''}><i style="width:${Math.max(1, r[1] / top * 100)}%"></i><span>${esc(r[0])}${r[2] == null ? '' : ` <span class="on">score ${r[2]}</span>`}</span><b>${money(r[1])}</b></li>`).join('');
  const under = rows.filter(r => r[2] != null && r[1] < home), topUnder = under.slice().sort((a, b) => b[2] - a[2])[0];
  $('verdict').textContent = `The ZBook works out at ${money(home)} a month. ` + (topUnder ? `${under.length} cloud models cost less for this workload, and the strongest of them, ${topUnder[0]}, scores ${topUnder[2]}.` : 'No cloud model here costs less for this workload.');
  $('local').tBodies[0].innerHTML = HOME.map(([n, s, g, t]) => { const h = tout * 1e6 / t / 3600 / 30.4; return `<tr><th scope="row">${by[n] ? nameBtn(n) : hfLink('https://huggingface.co/openai/gpt-oss-120b', 'model card on Hugging Face', n)}</th><td>${s}</td><td>${g}</td><td>${t}</td><td>${h > hours ? `<span class="no">${h.toFixed(1)}, too slow</span>` : h.toFixed(1)}</td></tr>`; }).join('');
};

$('pick').addEventListener('input', picks); $('find').addEventListener('input', grid); $('who').addEventListener('input', card);
$('srcs').addEventListener('input', show); $('bill').addEventListener('input', bill);
picks(); grid(); card(); show(); bill();
