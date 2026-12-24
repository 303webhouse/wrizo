// zz-guards-probe.mjs - runs the two source guards that are not harness files, on a hosted runner. A check branch only; never rides a train.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const cwd = fileURLToPath(new URL('../..', import.meta.url));
let bad = 0;
for (const s of ['scripts/c13/c13-standing.mjs', 'scripts/typing-latency-readers-guard.mjs']) {
  const r = spawnSync(process.execPath, [s], { cwd, encoding: 'utf8', env: { ...process.env, HARNESS_PARKED: '' } });
  console.log(`---- ${s} exit ${r.status}`);
  console.log((r.stdout || '').slice(-4000)); console.log((r.stderr || '').slice(-2000));
  if (r.status !== 0) bad += 1;
}
console.log(bad ? `ZZ-GUARDS-PROBE VERIFY: FAIL (${bad} of 2)` : 'ZZ-GUARDS-PROBE VERIFY: PASS (2 checks)');
process.exitCode = bad ? 1 : 0;
