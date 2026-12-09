// NEVER MERGE (PRESETS-B): runs the four preference checks that live in harness/writing-audit/ (the hosted runner takes top-level file names only).
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FILES = ['reorg-prefs-saved', 'room-pref-saved', 'writing-goal-saved', 'writing-pref-saved'];
let good = 0;
for (const f of FILES) {
  const r = spawnSync(process.execPath, [`scripts/harness/writing-audit/${f}.mjs`], { cwd: APP, encoding: 'utf8', env: process.env, maxBuffer: 64 * 1024 * 1024 });
  const out = `${r.stdout || ''}${r.stderr || ''}`.trim().split(/\r?\n/);
  if (r.status === 0) good += 1;
  console.log(`${r.status === 0 ? 'PASS' : 'FAIL'}  ${f} :: ${out[out.length - 1]}`);
  if (r.status !== 0) console.log(out.filter((l) => !l.startsWith('PASS')).join('\n').slice(0, 4000));
}
console.log(`PREFS-WRAP VERIFY: ${good === FILES.length ? 'PASS' : 'FAIL'} (${good}/${FILES.length})`);
process.exit(good === FILES.length ? 0 : 1);
