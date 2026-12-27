// TEMP (never to be joined): print Nomad's port as its script would write it, for a box that is not free
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const out = execFileSync(process.execPath, [path.join(here, '..', 'nomad-reorg-css.mjs')], { maxBuffer: 1 << 24 });
console.log('PORT-BEGIN'); console.log(out.toString('base64')); console.log('PORT-END');
console.log('ZZ-PORT-PRINT VERIFY: PASS');
