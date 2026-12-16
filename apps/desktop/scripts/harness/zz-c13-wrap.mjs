// NEVER MERGE (PRESETS-B): runs the browserless standing word checks (scripts/c13/c13-standing.mjs) on a hosted runner, so no box turn is asked for them.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const run = (cmd, args) => spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
// the checks compare against old commits, which a shallow checkout does not hold
if (run('git', ['rev-parse', '--is-shallow-repository']).stdout.trim() === 'true') console.log(`fetched history: ${run('git', ['fetch', '--unshallow', '--quiet', 'origin']).status}`);
const all = run(process.execPath, ['apps/desktop/scripts/c13/c13-standing.mjs']);
console.log(`${all.stdout}${all.stderr}`);
if (all.status !== 0) {
  const lex = run(process.execPath, ['apps/desktop/scripts/c13/c13-10c-lexicon.mjs', '--base', '01ae2fbc', '--gone', 'docs/cleanup/c13-11-lexicon.txt,docs/cleanup/c13-12b-lexicon.txt,docs/cleanup/c13-12a-lexicon.txt']);
  console.log(`${lex.stdout}${lex.stderr}`.split('\n').filter((l) => !l.startsWith('PASS')).join('\n').slice(0, 6000));
}
const typing = run(process.execPath, ['apps/desktop/scripts/typing-latency-readers-guard.mjs']);
console.log(`${typing.stdout}${typing.stderr}`);
const ok = all.status === 0 && typing.status === 0;
console.log(`C13-WRAP VERIFY: ${ok ? 'PASS (1/1)' : 'FAIL (0/1)'}`);
process.exit(ok ? 0 : 1);
