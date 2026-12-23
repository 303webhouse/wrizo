// A PROBE, never merged (Dec 10): runs the two source guards that are not harness files (typing-latency-readers-guard, c13-standing) on a hosted runner while the box is shut, on this branch's tree.
// It reads the source only; no browser and no build of its own.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const desktop = fileURLToPath(new URL('../../', import.meta.url));
const guards = ['scripts/typing-latency-readers-guard.mjs', 'scripts/c13/c13-standing.mjs'];
let failed = 0;
for (const guard of guards) {
  const run = spawnSync(process.execPath, [guard], { cwd: desktop, encoding: 'utf8', timeout: 600000 });
  const tail = `${run.stdout ?? ''}${run.stderr ?? ''}`.trim().split('\n').slice(-20).join('\n');
  if (run.status !== 0) failed += 1;
  console.log(`${run.status === 0 ? 'PASS' : 'FAIL'}  ${guard} (exit ${run.status})\n${tail}`);
}
console.log(failed === 0 ? `ZZ-NOMAD-TWO-GUARDS VERIFY: PASS (${guards.length} checks)` : `ZZ-NOMAD-TWO-GUARDS VERIFY: FAIL (${failed} of ${guards.length})`);
process.exit(failed === 0 ? 0 : 1);
