// TRUST, L128's pair (never joined): pair-plan.mjs run on a hosted machine, since this PC's box is another lane's. Its three sends land in the run's artifact.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..', '..');
const out = path.join(process.env.RUNNER_TEMP || root, 'suite', 'zz-pair-plan');
const r = spawnSync(process.execPath, [path.join(here, '..', 'pair-plan.mjs'), '--tree', root, '--ref', '0aa80e0c1c1e93f8e61c7866312e8d731f8c8ec2', '--weights', path.join(here, '..', 'ci-shard-weights.txt'), '--out', out, '--name', 'l128'], { encoding: 'utf8' });
process.stdout.write(String(r.stdout) + String(r.stderr));
console.log(r.status === 0 ? 'ZZ-PAIR-PLAN VERIFY: PASS (1 checks)' : 'ZZ-PAIR-PLAN VERIFY: FAIL - 1/1');
process.exit(r.status === 0 ? 0 : 1);
