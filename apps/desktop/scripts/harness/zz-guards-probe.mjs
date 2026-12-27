// PROBE ONLY (never joined): all the guards (scripts/guards.mjs) as one file for a hosted runner
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const r = spawnSync(process.execPath, [path.join(here, '..', 'guards.mjs')], { cwd: path.join(here, '..', '..'), encoding: 'utf8', timeout: 780000, maxBuffer: 1 << 26 });
console.log(r.stdout ?? ''); console.log(r.stderr ?? '');
console.log(`\nGUARDS-PROBE VERIFY: ${r.status === 0 ? 'PASS' : 'FAIL'}`);
process.exit(r.status === 0 ? 0 : 1);
