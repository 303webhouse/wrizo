// A side branch only, never merged: runs the two SOURCE GUARDS that live outside this folder on Actions while the PC box is shut (Fable, Dec 10).
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const scripts = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0;
for (const f of ['typing-latency-readers-guard.mjs', 'c13/c13-standing.mjs']) {
  const r = spawnSync(process.execPath, [path.join(scripts, f)], { cwd: path.resolve(scripts, '..'), encoding: 'utf8' });
  console.log(`--- ${f}\n${r.stdout}${r.stderr}`);
  console.log(`${r.status === 0 ? 'PASS' : 'FAIL'}  ${f}`);
  if (r.status !== 0) fails += 1;
}
console.log(`\nOUTSIDE-GUARDS VERIFY: ${fails ? `FAIL - ${fails}/2` : 'PASS (2 checks)'}`);
process.exit(fails ? 1 : 0);
