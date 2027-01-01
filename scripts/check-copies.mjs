// Are the copies of the page the same file? Copies are compared by SHA-256 of index.html, byte for byte.
//   node scripts/check-copies.mjs --which <sha256>    before publishing: which commit does this copy come from?
//   node scripts/check-copies.mjs <artifact sha256>   after publishing: build, live page and artifact together
// Ends with 0 synchronized, 1 mismatch or unknown copy, 2 unverified because a copy could not be read.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const LIVE = 'https://btaira.github.io/ai-models-guide/';
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

export function compareCopies({ build, live, artifact }) {
  const copies = { 'live page': live, artifact };
  const differs = Object.keys(copies).filter((name) => copies[name] && copies[name] !== build);
  const unread = Object.keys(copies).filter((name) => !copies[name]);
  if (differs.length) return { status: 'MISMATCH', code: 1, why: `${differs.join(' and ')} differs from the build` };
  if (unread.length) return { status: 'UNVERIFIED', code: 2, why: `${unread.join(' and ')} could not be read` };
  return { status: 'SYNCHRONIZED', code: 0, why: 'build, live page and artifact are the same file' };
}

// GitHub Pages needs a minute or two after a push, so wait for the new file, but not forever.
async function readLive(build, tries = 10, wait = 30_000) {
  let last;
  for (let i = 1; i <= tries; i++) {
    try {
      const response = await fetch(`${LIVE}?sha=${build.slice(0, 12)}-${i}`, { signal: AbortSignal.timeout(30_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      last = sha(Buffer.from(await response.arrayBuffer()));
      if (last === build) return last;
      console.log(`live page, try ${i} of ${tries}: still another version`);
    } catch (error) {
      console.log(`live page, try ${i} of ${tries}: ${error.cause?.message ?? error.message}`);
    }
    if (i < tries) await sleep(wait);
  }
  return last;
}

function whichCommit(wanted) {
  const git = (...args) => execFileSync('git', args, { cwd: fileURLToPath(new URL('..', import.meta.url)), maxBuffer: 1 << 28 });
  for (const line of git('log', '--format=%h %s', '--', 'index.html').toString().trim().split('\n')) {
    if (sha(git('show', `${line.split(' ')[0]}:index.html`)) === wanted) return line;
  }
  return null;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [first, second] = process.argv.slice(2);
  const given = first === '--which' ? second : first;
  if (given && !/^[0-9a-f]{64}$/.test(given)) throw new Error('give the full SHA-256 of the copy, 64 characters');
  if (first === '--which') {
    const commit = given && whichCommit(given);
    console.log(commit ? `This copy is commit ${commit}` : 'This copy matches no commit: it was edited somewhere else. Do not overwrite it.');
    process.exitCode = commit ? 0 : 1;
  } else {
    const build = sha(await readFile(new URL('../index.html', import.meta.url)));
    const live = await readLive(build);
    const result = compareCopies({ build, live, artifact: given });
    console.log(`build     ${build}\nlive page ${live ?? 'not read'}\nartifact  ${given ?? 'not read'}\n${result.status}: ${result.why}`);
    process.exitCode = result.code;
  }
}
