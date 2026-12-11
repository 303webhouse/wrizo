// PROBE (never merge): the two SOURCE GUARDS that live outside the harness folder, run on a runner.
import { spawnSync } from 'node:child_process';
let bad = 0;
for (const s of ['../typing-latency-readers-guard.mjs', '../c13/c13-standing.mjs']) {
  const r = spawnSync(process.execPath, [new URL(s, import.meta.url).pathname], { encoding: 'utf8', cwd: new URL('../../../../', import.meta.url).pathname });
  console.log(`== ${s} exit ${r.status}\n${(r.stdout || '').slice(-3000)}\n${(r.stderr || '').slice(-1500)}`);
  if (r.status !== 0) bad++;
}
console.log(bad ? `PROBE-TWO-GUARDS VERIFY: FAIL - ${bad}/2 failed` : 'PROBE-TWO-GUARDS VERIFY: PASS (2/2)');
process.exit(bad ? 1 : 0);
