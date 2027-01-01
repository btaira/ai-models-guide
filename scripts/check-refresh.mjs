// Checks a weekly refresh before it is committed, and prints what moved: node scripts/check-refresh.mjs
// It compares the working copy with the last commit, so the previous rows are always the published ones.
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';

const list = (rows) => rows.map(([name, value]) => `${name} ${value}`).join(', ');

// upd is the date a model last entered, left or moved on a card. Nothing else may change it.
export function checkRefresh(before, after) {
  const problems = [], changes = [];
  const cards = (file) => file.sources.flatMap((s) => s.cards.map((c) => [`${s.name}, ${c.t}`, c]));
  const old = cards(before), now = cards(after);
  if (!isDeepStrictEqual(old.map(([key]) => key), now.map(([key]) => key))) {
    return { problems: ['the cards or their order changed, which a weekly refresh must not do'], changes };
  }
  for (const [i, [key, c]] of now.entries()) {
    const was = old[i][1], names = c.rows.map(([name]) => name), wasNames = was.rows.map(([name]) => name);
    const moved = !isDeepStrictEqual(names, wasNames), want = moved ? after.read : was.upd;
    if (c.upd !== want) problems.push(`${key}: upd is ${c.upd}, should be ${want}`);
    if (isDeepStrictEqual(c.rows, was.rows)) continue;
    const entered = names.filter((name) => !wasNames.includes(name)), left = wasNames.filter((name) => !names.includes(name));
    const what = [
      names[0] !== wasNames[0] && `new #1 ${names[0]} (was ${wasNames[0]})`,
      entered.length && `in ${entered.join(', ')}`,
      left.length && `out ${left.join(', ')}`
    ].filter(Boolean).join('; ') || (moved ? 'order changed' : 'values only');
    changes.push(`${key}: ${what}\n  was ${list(was.rows)}\n  now ${list(c.rows)}`);
  }
  return { problems, changes };
}

export function checkScope({ files, before, after, titles }) {
  const problems = [], allowed = ['index.html', 'src/aa.json', 'src/boards.json', 'src/build.py'], line = /^VERSION = "v(\d+)\.(\d+)"$/m;
  for (const file of files) if (!allowed.includes(file)) problems.push(`${file} changed, which a weekly refresh must not do`);
  if (before.replace(line, '') !== after.replace(line, '')) problems.push('src/build.py changed by more than the version line');
  const [, major, minor] = before.match(line), version = after.match(line)[0].split('"')[1], next = `v${major}.${+minor + 1}`;
  if (version !== next) problems.push(`the version is ${version}, should be ${next}`);
  if (titles.some((title) => title.split(/[\s:]/)[0] === version)) problems.push(`${version} is already used in a commit title`);
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = new URL('..', import.meta.url);
  const git = (...args) => execFileSync('git', args, { cwd: fileURLToPath(root), maxBuffer: 1 << 28 }).toString();
  const read = (path) => readFile(new URL(path, root), 'utf8');
  const { problems, changes } = checkRefresh(JSON.parse(git('show', 'HEAD:src/boards.json')), JSON.parse(await read('src/boards.json')));
  problems.push(...checkScope({
    files: git('status', '--porcelain').split('\n').filter(Boolean).map((entry) => entry.slice(3)),
    before: git('show', 'HEAD:src/build.py'), after: await read('src/build.py'), titles: git('log', '--format=%s').trim().split('\n')
  }));
  console.log(changes.join('\n') || 'No rows changed.');
  console.log(problems.length ? `\nPROBLEM: ${problems.join('\nPROBLEM: ')}` : '\nRefresh rules ok.');
  process.exitCode = problems.length ? 1 : 0;
}
