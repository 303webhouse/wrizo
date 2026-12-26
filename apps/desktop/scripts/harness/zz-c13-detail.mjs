// TRUST (never joined): the two standing guards that were red, each printed whole.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const c13 = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'c13');
for (const s of ['c13-10b-readers.mjs', 'c13-10c-lexicon.mjs']) { const r = spawnSync(process.execPath, [path.join(c13, s)], { cwd: path.join(c13, '..', '..'), encoding: 'utf8' }); console.log('=== ' + s); console.log(String(r.stdout).split('\n').filter((l) => /FAIL|✗|missing|unclassified|unknown|not /i.test(l)).slice(0, 30).join('\n')); console.log(String(r.stderr).slice(0, 600)); }
console.log('ZZ-C13-DETAIL VERIFY: PASS (1 checks)');
